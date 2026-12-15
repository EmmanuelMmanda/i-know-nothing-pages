// Local Node edition. Hosted workspaces use their host's authenticated identity.
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const hash = value => createHash('sha256').update(value).digest('hex');
const sessionSeconds = 8 * 60 * 60;
const dummySalt = randomBytes(16);
const dummyKey = randomBytes(32);
const headers = { 'Cache-Control': 'no-store' };
const fail = (error, status) => Response.json({ error }, { status, headers });

export function initAuth(db) {
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('customer','staff')),
      salt BLOB NOT NULL, passkey BLOB NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sessions (
      digest TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      expires INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS sessions_expire ON sessions(expires);
    CREATE TABLE IF NOT EXISTS auth_limits (
      bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, deadline INTEGER NOT NULL
    ) STRICT;
  `);
  db.prepare('DELETE FROM sessions WHERE expires <= ?').run(Date.now());
}

// Fixed-window reservations happen before asynchronous password work. The server
// is loopback-only, so cap the process as well as individual usernames.
function reserve(db, bucket, limit, seconds) {
  const now = Date.now();
  db.prepare('DELETE FROM auth_limits WHERE deadline <= ?').run(now);
  return db.prepare(`INSERT INTO auth_limits VALUES (?, 1, ?)
    ON CONFLICT(bucket) DO UPDATE SET count = count + 1 WHERE count < ?`)
    .run(bucket, now + seconds * 1000, limit).changes === 1;
}

function validate(data, signup) {
  if (typeof data?.username !== 'string' || typeof data.password !== 'string') return null;
  const username = data.username.trim();
  const password = data.password;
  if (!/^[A-Za-z0-9_.-]{3,40}$/.test(username) || !password.isWellFormed() ||
      password.length < 12 || password.length > 128 || !password.trim()) return null;
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (signup && (!name.isWellFormed() || name.length < 2 || name.length > 60 ||
      /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(name))) return null;
  return { username: username.toLowerCase(), name, password };
}

// OWASP's 32 MiB scrypt profile, with a distinct random salt for every account.
function keyFor(password, salt) {
  return derive(password, salt, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 ** 2 });
}

function insertAccount(db, data, salt, key, role) {
  const id = randomUUID();
  const result = db.prepare(`INSERT INTO accounts (id, username, name, role, salt, passkey)
    VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(username) DO NOTHING`)
    .run(id, data.username, data.name, role, salt, key);
  return result.changes ? { id, name: data.name, role } : null;
}

// Called exclusively from the operator's local CLI. No HTTP route grants staff.
export async function createStaff(db, input) {
  const data = validate(input, true);
  if (!data) throw Object.assign(new Error('invalid'), { code: 'invalid' });
  const salt = randomBytes(16);
  const user = insertAccount(db, data, salt, await keyFor(data.password, salt), 'staff');
  if (!user) throw Object.assign(new Error('duplicate'), { code: 'duplicate' });
  return user;
}

function cookieDetails(request) {
  const url = new URL(request.url);
  const path = url.pathname.split('/api/')[0];
  const secure = url.protocol === 'https:';
  const prefix = secure ? '__Host-' : '';
  const name = prefix + 'ikn_' + hash(url.origin + (path === url.pathname ? '' : path)).slice(0, 16);
  const pair = (request.headers.get('cookie') || '').split(';').map(p => p.trim())
    .find(p => p.startsWith(name + '='));
  const token = pair?.slice(name.length + 1);
  return {
    digest: token && /^[a-f0-9]{64}$/.test(token) ? hash(token) : null,
    serialize: value => `${name}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${value ? sessionSeconds : 0}${secure ? '; Secure' : ''}`
  };
}

export async function getUser(db, request) {
  const { digest } = cookieDetails(request);
  if (!digest) return null;
  const row = db.prepare(`SELECT id, name, role FROM sessions JOIN accounts ON sessions.owner = accounts.id
    WHERE digest = ? AND expires > ?`).get(digest, Date.now());
  return row ? { ...row } : null;
}

// Rotate on login. Both account creation and session issuance commit together.
function changeSession(db, request, getAccount) {
  const cookie = cookieDetails(request);
  db.exec('BEGIN IMMEDIATE');
  try {
    const user = getAccount();
    if (user === false) {
      db.exec('ROLLBACK');
      return fail('duplicate', 409);
    }
    db.prepare('DELETE FROM sessions WHERE digest = ? OR expires <= ?').run(cookie.digest, Date.now());
    const token = user ? randomBytes(32).toString('hex') : '';
    if (user) db.prepare('INSERT INTO sessions VALUES (?, ?, ?)')
      .run(hash(token), user.id, Date.now() + sessionSeconds * 1000);
    db.exec('COMMIT');
    return Response.json({ user, hosted: false }, {
      headers: { ...headers, 'Set-Cookie': cookie.serialize(token) }
    });
  } catch (error) {
    if (db.isTransaction) db.exec('ROLLBACK');
    throw error;
  }
}

// The router checks origin, content type, request size and X-IKN on POST.
export async function identity(db, request, route) {
  if (route === 'session' && request.method === 'GET') {
    return Response.json({ user: await getUser(db, request), hosted: false }, { headers });
  }
  if (request.method !== 'POST') return fail('invalid', 405);
  if (route === 'logout') return changeSession(db, request, () => null);
  if (route !== 'login' && route !== 'register') return fail('missing', 404);
  const signup = route === 'register';
  const data = validate(await request.json().catch(() => null), signup);
  if (!data) return fail('invalid', 400);
  const bucket = route + ':' + hash(data.username);
  if (!reserve(db, 'local', 60, 60) || !reserve(db, bucket, 8, 300)) return fail('limit', 429);
  if (signup) {
    const salt = randomBytes(16);
    const key = await keyFor(data.password, salt);
    return changeSession(db, request, () => insertAccount(db, data, salt, key, 'customer') ?? false);
  }
  const account = db.prepare('SELECT * FROM accounts WHERE username = ?').get(data.username);
  const actual = await keyFor(data.password, account?.salt ?? dummySalt);
  if (!timingSafeEqual(actual, account?.passkey ?? dummyKey) || !account) return fail('credentials', 401);
  db.prepare('DELETE FROM auth_limits WHERE bucket = ?').run(bucket);
  const { id, name, role } = account;
  return changeSession(db, request, () => ({ id, name, role }));
}
