// Run from a generated site with node --test journeys.test.mjs.
// Exercise the application's actual request handler. No service or fixtures required.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createApp } from './server.mjs';
import { createStaff } from './auth.mjs';

const origin = 'http://127.0.0.1:3000';
const config = {
  variant: 'coast', name: 'Povu', kind: 'laundry', city: 'Dar es Salaam', hosted: false, other: '',
  items: [
    { id: 'shati', sw: 'Shati', en: 'Shirt', price: 1500 },
    { id: 'suruali', sw: 'Suruali', en: 'Trousers', price: 2500 }
  ]
};
const person = username => ({ username, name: 'Mfano ' + username, password: randomUUID() });
const date = days => new Date(Date.now() + 3600000 * (3 + 24 * days)).toISOString().slice(0, 10);
const basket = () => ({
  key: randomUUID(), day: date(1), slot: 'pm', note: 'Usitie manukato',
  items: [{ id: 'shati', qty: 2 }, { id: 'suruali', qty: 1 }]
});
const update = (order, action, amount) => ({ key: randomUUID(), version: order.version, action, amount });
const route = order => 'orders/' + order.id;

async function fresh(t) {
  const app = await createApp({ dbPath: ':memory:', config });
  t.after(() => app.close());
  return app;
}

// One cookie jar per person. A negative case must return the expected error
// without setting a successful state or exposing an order.
function client(app, initialCookie = '') {
  let cookie = initialCookie;
  async function send(path, body, expectedError, extraHeaders = {}) {
    const post = body !== undefined;
    const headers = post ? { 'Content-Type': 'application/json', 'X-IKN': '1', Origin: origin } : {};
    if (cookie) headers.Cookie = cookie;
    const request = new Request(origin + '/api/' + path, {
      method: post ? 'POST' : 'GET', headers: { ...headers, ...extraHeaders },
      body: post ? JSON.stringify(body) : undefined
    });
    const res = await app.handle(request);
    const result = await res.json();
    if (expectedError) {
      assert.ok(res.status >= 400 && res.status < 500, path + ' should reject this request');
      assert.ok([expectedError].flat().includes(result.error), path + ' returned ' + result.error);
      assert.equal(result.order, undefined);
    } else {
      assert.ok(res.ok, path + ' returned ' + res.status + ' ' + (result.error || ''));
    }
    const set = res.headers.get('set-cookie');
    if (set) {
      assert.match(set, /HttpOnly/i);
      assert.match(set, /SameSite=Strict/i);
      cookie = set.split(';', 1)[0];
    }
    return result;
  }
  send.cookie = () => cookie;
  return send;
}

async function setup(t) {
  const app = await fresh(t);
  const customer = client(app), staff = client(app);
  const operator = person('Rehema');
  await createStaff(app.db, operator);
  assert.equal((await staff('login', operator)).user.role, 'staff');
  await customer('register', person('Amani'));
  return { app, customer, staff };
}

test('01 · Customer signup, sign-out and return with a new session', async t => {
  const app = await fresh(t), customer = client(app), user = person('Amani');
  await customer('orders', undefined, 'login');
  await customer('register', { ...user, password: 'short' }, 'invalid');
  const { user: saved } = await customer('register', { ...user, role: 'staff' });
  assert.equal(saved.role, 'customer');
  assert.deepEqual(Object.keys(saved).sort(), ['id', 'name', 'role']);
  assert.deepEqual((await customer('session')).user, saved);
  await client(app)('register', { ...user, username: 'AMANI' }, 'duplicate');
  const previous = customer.cookie();
  assert.ok(previous);
  await customer('logout', {});
  assert.equal((await client(app, previous)('session')).user, null);
  await customer('login', { ...user, password: randomUUID() }, 'credentials');
  assert.equal((await customer('session')).user, null);
  assert.deepEqual((await customer('login', user)).user, saved);
  assert.notEqual(customer.cookie(), previous);
});

test('02 · Booking validates quantity, schedule, identity and catalog prices', async t => {
  const customer = client(await fresh(t));
  await customer('register', person('Amani'));
  const cart = basket();
  for (const bad of [
    { day: date(-2) }, { day: date(32) }, { slot: 'night' }, { note: 'x'.repeat(201) },
    { items: [] }, { items: [cart.items[0], cart.items[0]] }, { items: [{ id: 'unknown', qty: 1 }] },
    ...[0, 1.5, 100].map(qty => ({ items: [{ id: 'shati', qty }] }))
  ]) await customer('orders', { ...cart, ...bad }, 'invalid');
  assert.equal((await customer('orders')).orders.length, 0);
  const { order } = await customer('orders', {
    ...cart, customer: 'Other', total: 1, paid: 1, items: cart.items.map(i => ({ ...i, price: 1 }))
  });
  assert.equal(order.customer, 'Mfano Amani');
  assert.equal(order.total, 5500);
  assert.equal(order.paid, 0);
  assert.equal(order.items[0].price, 1500);
  assert.equal(order.slot, 'pm');
  assert.equal(order.note, cart.note);
});

test('03 · A lost response or double tap creates a single order, a new request creates another', async t => {
  const customer = client(await fresh(t));
  await customer('register', person('Amani'));
  const cart = basket();
  const [one, two] = await Promise.all([customer('orders', cart), customer('orders', cart)]);
  assert.deepEqual(one.order, two.order);
  await customer('orders', { ...cart, slot: 'am' }, 'conflict');
  assert.equal((await customer('orders')).orders.length, 1);
  const second = await customer('orders', { ...cart, key: randomUUID() });
  assert.notEqual(second.order.id, one.order.id);
  assert.equal((await customer('orders')).orders.length, 2);
});

test('04 · Separate customer histories, staff queue and walk-in orders', async t => {
  const { app, customer, staff } = await setup(t);
  const other = client(app);
  await other('register', person('Zawadi'));
  const { order } = await customer('orders', basket());
  await other(route(order), update(order, 'cancel'), ['denied', 'missing']);
  await customer(route(order), update(order, 'advance'), 'denied');
  await customer(route(order), update(order, 'pay', 1000), 'denied');
  await staff('orders', basket(), 'invalid');
  const walk = await staff('orders', { ...basket(), customer: 'Mgeni' });
  assert.equal(walk.order.customer, 'Mgeni');
  assert.deepEqual((await customer('orders')).orders, [order]);
  assert.deepEqual((await other('orders')).orders, []);
  assert.deepEqual(new Set((await staff('orders')).orders.map(o => o.id)), new Set([order.id, walk.order.id]));
});

test('05 · Deposit, correction, settlement and handover produce a traceable customer receipt', async t => {
  const { customer, staff } = await setup(t);
  const cart = basket(), first = (await customer('orders', cart)).order;
  const path = route(first);
  const deposit = update(first, 'pay', 2000);
  const paid = (await staff(path, deposit)).order;
  assert.equal(paid.total - paid.paid, 3500);
  await staff(path, update(paid, 'cancel'), 'balance');
  await staff(path, update(paid, 'pay', 3501), 'balance');
  await staff(path, update(paid, 'pay', 0), 'invalid');
  const working = (await staff(path, update(paid, 'advance'))).order;
  assert.equal(working.status, 'working');
  const ready = (await staff(path, update(working, 'advance'))).order;
  assert.equal(ready.status, 'ready');
  await staff(path, update(ready, 'advance'), 'balance');
  const settled = (await staff(path, update(ready, 'pay', 3500))).order;
  const done = (await staff(path, update(settled, 'advance'))).order;
  assert.equal(done.status, 'collected');
  assert.equal(done.paid, done.total);
  assert.deepEqual(done.events.map(e => e.action), ['create', 'pay', 'advance', 'advance', 'pay', 'advance']);
  assert.deepEqual(done.events.filter(e => e.action === 'pay').map(e => e.amount), [2000, 3500]);
  assert.deepEqual((await staff(path, deposit)).order, done);
  assert.deepEqual((await customer('orders', cart)).order, done);
  await staff(path, update(done, 'advance'), 'conflict');
  assert.deepEqual((await customer('orders')).orders, [done]);
});

test('06 · Duplicate payment keys and stale versions never credit twice', async t => {
  const { customer, staff } = await setup(t);
  const { order } = await customer('orders', basket());
  const path = route(order), payment = update(order, 'pay', 1000);
  const [a, b] = await Promise.all([staff(path, payment), staff(path, payment)]);
  assert.deepEqual(a.order, b.order);
  assert.equal(a.order.paid, 1000);
  await staff(path, { ...payment, amount: 1200 }, 'conflict');
  await staff(path, update(order, 'pay', 1000), 'conflict');
  const current = (await customer('orders')).orders[0];
  assert.equal(current.paid, 1000);
  assert.equal(current.events.length, 2);
});

test('07 · Customers can cancel before work starts, staff can also cancel unpaid work', async t => {
  const { customer, staff } = await setup(t);
  const { order } = await customer('orders', basket());
  const cancelled = (await customer(route(order), update(order, 'cancel'))).order;
  assert.equal(cancelled.status, 'cancelled');
  await staff(route(order), update(cancelled, 'pay', 100), 'conflict');
  const second = (await customer('orders', basket())).order;
  const working = (await staff(route(second), update(second, 'advance'))).order;
  await customer(route(second), update(working, 'cancel'), 'conflict');
  assert.equal((await staff(route(second), update(working, 'cancel'))).order.status, 'cancelled');
});

test('08 · Requests missing same-origin confirmation cannot change the order book', async t => {
  const customer = client(await fresh(t));
  await customer('register', person('Amani'));
  for (const headers of [{ Origin: 'https://other.example' }, { 'X-IKN': '' }]) {
    await customer('orders', basket(), ['invalid', 'denied'], headers);
  }
  assert.equal((await customer('orders')).orders.length, 0);
});

test('09 · Reopening the database preserves the original prices and payment history', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ikn-orders-'));
  const dbPath = join(dir, 'test.db'), user = person('Amani'), clerk = person('Rehema');
  let app;
  try {
    app = await createApp({ dbPath, config });
    const customer = client(app), staff = client(app);
    await customer('register', user);
    await createStaff(app.db, clerk);
    await staff('login', clerk);
    const { order } = await customer('orders', basket());
    const { order: paid } = await staff(route(order), update(order, 'pay', 500));
    await app.close();
    app = null;
    const updated = { ...config, items: config.items.map(item => ({ ...item, price: 3000 })) };
    app = await createApp({ dbPath, config: updated });
    const returning = client(app);
    await returning('login', user);
    assert.deepEqual((await returning('orders')).orders, [paid]);
    assert.equal((await returning('orders', basket())).order.total, 9000);
  } finally {
    if (app) await app.close();
    await rm(dir, { recursive: true, force: true });
  }
});

// Read this build, not the example catalog. Operate on a disposable database.
test('10 · This site serves its actual catalog, assets, order total and receipt', async t => {
  const { readFile } = await import('node:fs/promises');
  const cfg = JSON.parse(await readFile(new URL('./config.json', import.meta.url), 'utf8'));
  const app = createApp({dbPath: ':memory:', config: cfg});
  t.after(() => app.close());
  const get = async file => {
    const response = await app.handle(new Request(origin + '/' + file));
    assert.equal(response.status, 200, file);
    return response;
  };
  assert.deepEqual(await (await get('config.json')).json(), cfg);
  for (const file of ['', 'main.js', 'ledger.js', 'landing.js', 'hero.svg', 'mark.svg', 'base.css', 'landing.css', 'ledger.css']) {
    assert.ok((await (await get(file)).text()).length > 100, file);
  }
  assert.ok(cfg.items.length > 0 && cfg.items.length <= 80);
  assert.equal(new Set(cfg.items.map(item=>item.id)).size, cfg.items.length);
  for (const item of cfg.items) {
    assert.ok(item.sw.trim() && item.en.trim());
    assert.ok(Number.isSafeInteger(item.price) && item.price > 0);
  }
  const customer = client(app), staff = client(app), operator = person('Asha');
  await createStaff(app.db, operator);
  await staff('login', operator);
  await customer('register', person('Zawadi'));
  const items = cfg.items.slice(0,2).map(({id}, i)=>({id, qty:2-i}));
  const total = cfg.items[0].price*2 + (cfg.items[1]?.price || 0);
  let {order} = await customer('orders', {...basket(), items});
  assert.equal(order.total, total);
  const path = route(order);
  const part = Math.floor(total/2);
  for (const amount of [part, total-part]) {
    const request = update(order, 'pay', amount);
    order = (await staff(path, request)).order;
    assert.deepEqual((await staff(path, request)).order, order);
  }
  for (let i=0; i<3; i++) order = (await staff(path, update(order, 'advance'))).order;
  assert.equal(order.status,'collected');
  assert.equal(order.paid,total);
  assert.deepEqual((await customer(path)).order, order);
});
