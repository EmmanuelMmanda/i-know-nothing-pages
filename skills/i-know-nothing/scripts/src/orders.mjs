// One row commits the event, balance, status, version and retry token together.
// The catalog and the authenticated identity are supplied only by the server.
const next = {new: 'working', working: 'ready', ready: 'collected'};
const json = (body, status = 200) => Response.json(body, {status, headers: {'Cache-Control':'no-store'}});
const error = (reason, status = 400) => json({error:reason}, status);
const conflict = () => error('conflict', 409);
const validKey = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const clean = (v, max) => typeof v === 'string' && v.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v);

function schedule(day, slot) {
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || !['am','pm'].includes(slot)) return false;
  const date = Date.parse(day + 'T00:00:00Z');
  if (!Number.isFinite(date) || new Date(date).toISOString().slice(0,10) !== day) return false;
  const daysAhead = date / 86400000 - Math.floor((Date.now() + 3 * 3600000) / 86400000);
  return daysAhead >= 0 && daysAhead <= 30;
}

function priceOrder(input, config, user) {
  const {day,slot,note = '',items} = input;
  const customer = user.role === 'staff' ? input.customer : user.name;
  if (!clean(customer,60) || !customer.trim() || !clean(note,200) ||
      typeof day !== 'string' || !schedule(day,slot) || !Array.isArray(items) ||
      !items.length || items.length > config.items.length) return null;
  let total = 0;
  const lines = new Map();
  for (const line of items) {
    if (!line || !Number.isInteger(line.qty) || line.qty < 1 || line.qty > 99 || lines.has(line.id)) return null;
    const item = config.items.find(x => x.id === line.id);
    if (!item || !Number.isSafeInteger(item.price) || item.price <= 0) return null;
    const {id,sw,en,price} = item;
    total += price * line.qty;
    if (!Number.isSafeInteger(total)) return null;
    lines.set(id, {id,sw,en,price,qty:line.qty});
  }
  return {customer:customer.trim(),items:[...lines.values()],day,slot,note:note.trim(),total};
}

// Read a consistent snapshot. A customer can only see their own orders.
// Use one query even for the entire staff queue, including receipt history.
async function read(db, site, user, id = null) {
  const where = ['r.site = ?', 'r.version = 1'];
  const bindings = [site];
  if (user.role !== 'staff') { where.push('r.owner = ?'); bindings.push(user.id); }
  if (id) { where.push('r.id = ?'); bindings.push(id); }
  const {results} = await db.prepare(`
    SELECT r.id, r.details, r.at AS created, v.version, v.status, v.paid,
      (SELECT json_group_array(json_object('action',e.action,'at',e.at,
                                          'amount',e.amount,'status',e.status))
         FROM (SELECT action,at,amount,status FROM order_log
                 WHERE site = r.site AND id = r.id ORDER BY version) AS e) AS history
    FROM order_log r JOIN order_log v ON v.site = r.site AND v.id = r.id
      AND v.version = (SELECT MAX(version) FROM order_log WHERE site = r.site AND id = r.id)
    WHERE ${where.join(' AND ')} ORDER BY r.at DESC, r.id DESC
  `).bind(...bindings).all();
  return results.map(({details,history,...row}) => {
    const events = JSON.parse(history);
    for (const e of events) if (e.action !== 'pay') delete e.amount;
    return {...JSON.parse(details),...row,events};
  });
}

function change(order, input, staff) {
  const {version,action,amount} = input;
  if (!['pay','advance','cancel'].includes(action) || !Number.isSafeInteger(version)) return error('invalid');
  if (!staff && action !== 'cancel') return error('denied', 403);
  if (version !== order.version || !Object.hasOwn(next,order.status)) return conflict();
  if (action === 'pay') {
    if (!Number.isSafeInteger(amount) || amount <= 0) return error('invalid');
    if (amount > order.total - order.paid) return error('balance',409);
    order.paid += amount;
  } else if (action === 'cancel') {
    if (order.paid) return error('balance',409);
    if (order.status !== 'new' && !(staff && order.status === 'working')) return conflict();
    order.status = 'cancelled';
  } else {
    if (order.status === 'ready' && order.paid !== order.total) return error('balance',409);
    order.status = next[order.status];
  }
  order.version++;
}

// Retain a digest rather than another copy of the submitted customer data.
async function fingerprint(id, input) {
  const payload = id ? [id,input.version,input.action,input.amount] :
    [input.customer,input.day,input.slot,input.note ?? '',Array.isArray(input.items) ?
      input.items.map(i => [i?.id,i?.qty]) : null];
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return Array.from(hash, n => n.toString(16).padStart(2,'0')).join('');
}

export async function orders(request,db,site,user,config,route) {
  if (!user || !user.id || !['customer','staff'].includes(user.role)) return error('login',401);
  const match = /^orders(?:\/([0-9A-F]{12}))?$/.exec(route);
  if (!match) return error('missing',404);
  const id = match[1];
  if (request.method === 'GET') {
    const rows = await read(db,site,user,id);
    return !id ? json({orders:rows}) : rows.length ? json({order:rows[0]}) : error('missing',404);
  }
  if (request.method !== 'POST') return error('invalid',405);
  if (request.headers.get('X-IKN') !== '1' ||
      !/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) return error('denied',403);
  let input;
  try { input = await request.json(); } catch { return error('invalid'); }
  if (!input || typeof input.key !== 'string' || !validKey.test(input.key)) return error('invalid');
  const key = input.key.toLowerCase();
  const hash = await fingerprint(id,input);

  // A retried operation returns the current state, even after later payments or a new day.
  const replay = async () => {
    const row = await db.prepare('SELECT id,request_hash FROM order_log WHERE site=? AND actor=? AND request_key=?')
      .bind(site,user.id,key).first();
    if (!row) return null;
    if (row.request_hash !== hash) return conflict();
    const [order] = await read(db,site,user,row.id);
    return order ? json({order}) : error('missing',404);
  };
  const previous = await replay();
  if (previous) return previous;
  let order, details = null;
  if (id) {
    [order] = await read(db,site,user,id);
    if (!order) return error('missing',404);
    const failure = change(order,input,user.role === 'staff');
    if (failure) return (await replay()) || failure;
  } else {
    const priced = priceOrder(input,config,user);
    if (!priced) return error('invalid');
    details = JSON.stringify(priced);
    const ref = crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase();
    order = {id:ref,version:1,status:'new',paid:0};
  }
  const action = id ? input.action : 'create';
  // Two writers at the same version cannot both win. Only the original
  // identity and matching payload can convert a conflict to a successful retry.
  const result = await db.prepare(`
    INSERT INTO order_log(site,id,version,owner,actor,request_key,request_hash,
                          details,action,status,amount,paid,at)
    VALUES(?,?,?,COALESCE((SELECT owner FROM order_log WHERE site=? AND id=? AND version=1),?),
           ?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING
  `).bind(site,order.id,order.version,site,order.id,user.id,user.id,key,hash,details,
          action,order.status,action === 'pay' ? input.amount : 0,order.paid,new Date().toISOString()).run();
  if (!result.meta.changes) return (await replay()) || conflict();
  const [saved] = await read(db,site,user,order.id);
  return saved ? json({order:saved}) : error('network',503);
}
