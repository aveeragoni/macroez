// Bogkeeper shop: one Cloudflare Worker at https://shop.macroez.com, with its own small database (D1).
//   GET                      what is for sale, and what this player owns
//   POST {item}              a signed-in player wants to pay by card: make a Stripe payment page
//   POST {item, pay:'coins'} a signed-in player pays with Trap Coins they bought before
//   POST {tasks:[ids]}      a signed-in player finished tasks in the game and collects the Trap Coins for them
//   POST with a Stripe note  Stripe says somebody paid or got a refund: write it down
// Player accounts stay on Supabase; this only asks Supabase who somebody is.
// Secrets, typed into Cloudflare by hand and never kept in these files:
//   STRIPE_KEY             a restricted key: Checkout Sessions = Write. Starts with rk_test_ (pretend money) or rk_live_ (real money)
//   STRIPE_WEBHOOK_SECRET  starts with whsec_
//   SHOP_TESTER            the email you sign in to the game with. Only that player sees the shop, until it is opened
//   SHOP_OPEN              yes = everybody sees the shop. Only counts with a live key

// cents: the price by card. coins: the price in Trap Coins
const ITEMS = {
  grown: { name: 'Five full-grown plants', cents: 199, coins: 200, about: 'Pick any five plants from the Bogkeeper shop, full grown, in every greenhouse you start.' },
  rare: { name: 'Rare plant collection', cents: 199, coins: 200, about: 'Six rare plants, full grown, in every greenhouse you start.' },
  land: { name: 'The big estate', cents: 299, coins: 300, about: 'Every greenhouse size, every house and every farm building, free to put up in every greenhouse you start.' },
  collect: { name: 'Collector plants', cents: 299, coins: 300, about: 'Six famous plants that can only be bought here, full grown, one of each in every greenhouse you start.' },
  mansion: { name: 'The mansion', cents: 1000, coins: 1000, about: 'A glass-roofed mansion with its own room for every kind of carnivorous plant, in every greenhouse you start.' },
  // made-up plants, each sold on its own
  ...Object.fromEntries([
    ['glowfly', 'Glow flytrap'], ['midas', 'Gold flytrap'], ['galaxy', 'Galaxy pitcher'], ['rainbow', 'Rainbow pitcher'],
    ['lavapot', 'Lava pitcher'], ['ember', 'Ember sundew'], ['frost', 'Frost trumpet'], ['phantom', 'Ghost cobra'],
  ].map(([id, name]) => [id, { name, cents: 99, coins: 100, about: 'A made-up magic plant, full grown, one in every greenhouse you start.' }])),
  // the only thing here that can be bought again and again: each one turns one plant to glass
  glass: { name: 'Glass plant', cents: 99, coins: 100, many: true, about: 'Turns one plant of your choice to clear glass, so you can see inside it. One plant in every greenhouse you start.' },
  all: { name: 'Everything', cents: 1499, coins: 1500, about: 'All the plants, all the buildings and the mansion. Glass plants and Trap Coins are sold separately.' },
};
// Trap Coins, by card only: [coins, cents]. The bigger the pack, the more coins for each dollar
const packs = (L) => Object.fromEntries(L.map(([coins, cents]) => ['coins' + coins, { name: coins.toLocaleString('en-US') + ' Trap Coins', cents, coins, about: 'Coins to spend on extras in Bogkeeper. They never expire, and they only work in this game.' }]));
const PACKS = packs([[100, 100], [330, 300], [600, 500], [1300, 1000], [2100, 1500]]);
// packs that are not sold any more. Never take one out: coins people bought are counted with this list
const EVERY_PACK = { ...packs([[300, 300], [500, 500], [1000, 1000], [1500, 1500]]), ...PACKS };
const SALE = { ...ITEMS, ...PACKS }, KNOWN = { ...ITEMS, ...EVERY_PACK };
// coins for finishing a task in the game. The game says when one is done, and a player could fake that. So each task pays an
// account once and never again: all of them together are the most anybody can get for free. What each task asks for is in app/shop.js
const TASKS = { catch10: 3, net: 3, fed10: 3, flower: 4, notes: 4, pit5: 5, seed: 5, sprout: 5, divide: 5, sell5: 5, cutting: 6, letters: 8, wild: 8,
  alive12: 8, trips3: 10, winter: 10, ten: 10, ribbon: 12, hybrid: 12, catch100: 15, grex3: 15, more: 20 };
const TASK = 'task'; // the "currency" of a row where somebody earned coins; "cents" is then the number of coins
const TRAP = 'trap'; // the "currency" of a row where somebody spent coins; "cents" is then the number of coins
const PAGE = 'https://macroez.com/bogkeeper/shop.html';
// public addresses, the same ones the game itself uses
const ACCOUNTS = 'https://vkflxtilvmwqjetxymkq.supabase.co', ACCOUNTS_KEY = 'sb_publishable_EvfDaFyLesHqk8pXKkxvTg_I9n4zYcP';
const STRIPE_VERSION = '2026-09-30.endive'; // the Stripe version this was written for, so their later changes do not break it

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

// everything below works for one request: E holds the secrets and the database
function shop(E) {
const env = (k) => String(E[k] || '').trim();
const isLive = () => !/_test_/.test(env('STRIPE_KEY')), live = () => isLive() ? 1 : 0; // no key at all: the shop is closed, but buyers keep what they own

// ---- the database. One row for every purchase, and one for every time coins are spent ----
const sql = (q, ...a) => E.DB.prepare(q).bind(...a);
async function table() {
  if (E.DB === made) return;
  await sql(`create table if not exists purchases (
    id integer primary key autoincrement, user_id text not null, item text not null, session text not null unique, intent text,
    cents integer not null default 0, currency text not null default 'usd', live integer not null,
    status text not null default 'paid' check (status in ('paid','refunded')), created_at text not null default (datetime('now')))`).run();
  await sql('create index if not exists purchases_user on purchases (user_id)').run();
  await sql('create index if not exists purchases_intent on purchases (intent)').run();
  made = E.DB;
}
// each session can only be in the table once. Gives back whether this one was new
async function add(x) {
  const r = await sql('insert into purchases (user_id, item, session, intent, cents, currency, live) values (?, ?, ?, ?, ?, ?, ?) on conflict (session) do nothing returning id',
    x.user_id, x.item, x.session, x.intent, x.cents, x.currency, x.live).all();
  return r.results.length > 0;
}

// ---- who is asking: the sign-in is checked with Supabase, never believed ----
async function whoIs(req) {
  const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (tok.split('.').length !== 3) return null;
  const r = await fetch(ACCOUNTS + '/auth/v1/user', { headers: { apikey: ACCOUNTS_KEY, Authorization: 'Bearer ' + tok } });
  if (!r.ok) return null;
  const u = await r.json();
  return u && u.id ? { id: u.id, email: String(u.email || '').toLowerCase() } : null;
}
// closed unless somebody decided otherwise: everybody gets in only with a live key AND SHOP_OPEN = yes
const everybody = () => /_live_/.test(env('STRIPE_KEY')) && env('SHOP_OPEN').toLowerCase() === 'yes';
const mayShop = (u) => !!env('STRIPE_KEY') && !!u && (everybody() || (!!u.email && u.email === env('SHOP_TESTER').toLowerCase()));
// what still has to be typed into Cloudflare: names only, never anything about what is in them except that it has the wrong shape
const missing = () => [['STRIPE_KEY', /^[rs]k_(live|test)_\w+$/], ['STRIPE_WEBHOOK_SECRET', /^whsec_\S+$/], ['SHOP_TESTER', /^[^\s@:]+@[^\s@]+$/]]
  .filter(([k, ok]) => !ok.test(env(k)) && !(k === 'SHOP_TESTER' && everybody())).map(([k]) => k + (env(k) ? ' looks wrong: paste only the value' : ''));
// what a player has: worked out from their purchases every time, so there is no separate number that could go wrong
async function account(uid) {
  const rows = (await sql('select item, cents, currency, status, session, intent from purchases where user_id = ? and live = ? order by id', uid, live()).all()).results;
  const paid = () => rows.filter((x) => x.status === 'paid'), spent = rows.filter((x) => x.currency === TRAP);
  let coins = paid().reduce((n, x) => n + (x.currency === TRAP ? -x.cents : x.currency === TASK ? x.cents : Object.hasOwn(EVERY_PACK, x.item) ? EVERY_PACK[x.item].coins : 0), 0);
  // a refund took coins back that were already spent: the newest things bought with coins go back too, until it adds up
  for (const x of spent.filter((y) => y.status === 'paid').reverse()) {
    if (coins >= 0) break;
    await sql("update purchases set status = 'refunded' where session = ?", x.session).run();
    x.status = 'refunded'; coins += x.cents;
  }
  const have = paid().map((x) => x.item);
  return { spent, have: { coins: Math.max(0, coins), glass: have.filter((k) => k === 'glass').length, owned: [...new Set(have)].filter((k) => Object.hasOwn(ITEMS, k) && !ITEMS[k].many),
    done: rows.filter((x) => x.currency === TASK).map((x) => x.item.slice(TASK.length + 1)) } };
}
const already = (a, id) => !ITEMS[id].many && (a.have.owned.includes(id) || a.have.owned.includes('all'));
// pay with coins. Every time coins are spent gets the next number, and the table takes each number only once: two clicks
// at the same moment can never spend the same coins twice. "once" names one press of the button, for when the answer got lost
async function spend(u, id, once) {
  const it = ITEMS[id];
  for (let i = 0; i < 5; i++) {
    const a = await account(u.id);
    if (once && a.spent.some((x) => x.intent === once)) return reply(a.have);
    if (already(a, id)) return reply({ error: 'You already own that.' }, 409);
    if (a.have.coins < it.coins) return reply({ error: 'You need ' + (it.coins - a.have.coins) + ' more Trap Coins.', ...a.have }, 402);
    const row = { user_id: u.id, item: id, session: [TRAP, isLive() ? 'live' : 'test', u.id, a.spent.length].join('_'), intent: once, cents: it.coins, currency: TRAP, live: live() };
    if (!(await add(row))) continue; // somebody was faster with this number: count again
    return reply((await account(u.id)).have);
  }
  return reply({ error: 'The shop is busy. No coins were spent. Try again.' }, 503);
}

// coins for tasks. The table takes each player's task only once, so asking twice never pays twice
async function finish(u, L) {
  const T = [...new Set(L)].filter((k) => typeof k === 'string' && Object.hasOwn(TASKS, k));
  if (!T.length) return reply({ error: 'That is not a task.' }, 400);
  let earned = 0;
  for (const k of T) if (await add({ user_id: u.id, item: TASK + ':' + k, session: [TASK, isLive() ? 'live' : 'test', u.id, k].join('_'), intent: null, cents: TASKS[k], currency: TASK, live: live() })) earned += TASKS[k];
  return reply({ ...(await account(u.id)).have, earned });
}

// ---- Stripe ----
async function stripe(path, params) {
  const r = await fetch('https://api.stripe.com/v1/' + path, {
    method: params ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + env('STRIPE_KEY'), 'Stripe-Version': STRIPE_VERSION, ...(params ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: params ? new URLSearchParams(params).toString() : undefined,
  });
  const j = await r.json();
  if (!r.ok) throw new Error('Stripe: ' + ((j.error && j.error.message) || r.status));
  return j;
}
// write one paid payment page down. Being told twice is fine: the session can only be in the table once
async function record(s) {
  if (!s || s.object !== 'checkout.session' || !s.metadata || s.metadata.game !== 'bogkeeper' || !Object.hasOwn(KNOWN, s.metadata.item)) return false;
  if (s.payment_status === 'unpaid' || s.status !== 'complete') return false;
  const row = { user_id: s.client_reference_id, item: s.metadata.item, session: s.id, intent: typeof s.payment_intent === 'string' ? s.payment_intent : null,
    cents: s.amount_total || 0, currency: s.currency || 'usd', live: s.livemode ? 1 : 0 };
  if (!row.user_id) return false;
  await add(row);
  return true;
}
const setStatus = (intent, status) => sql('update purchases set status = ? where intent = ?', status, String(intent)).run();

// the note really comes from Stripe: check its signature, and that it is fresh
async function signed(body, header) {
  const parts = header.split(',').map((x) => x.trim().split('='));
  const t = (parts.find((p) => p[0] === 't') || [])[1], sigs = parts.filter((p) => p[0] === 'v1').map((p) => p[1]);
  if (!t || !sigs.length || !env('STRIPE_WEBHOOK_SECRET') || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const e = new TextEncoder(), key = await crypto.subtle.importKey('raw', e.encode(env('STRIPE_WEBHOOK_SECRET')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const want = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, e.encode(t + '.' + body)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  return sigs.some((s) => { if (s.length !== want.length) return false; let d = 0; for (let i = 0; i < s.length; i++) d |= s.charCodeAt(i) ^ want.charCodeAt(i); return d === 0; });
}
async function webhook(req) {
  const body = await req.text();
  if (!(await signed(body, req.headers.get('Stripe-Signature') || ''))) return reply({ error: 'The signature does not match. Check STRIPE_WEBHOOK_SECRET.' }, 400);
  const ev = JSON.parse(body), o = ev.data && ev.data.object;
  if (!o) return reply({ error: 'This webhook sends thin events. Make it again and choose Snapshot.' }, 400);
  if (ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') await record(o);
  else if (ev.type === 'charge.refunded' && o.refunded && o.payment_intent) await setStatus(o.payment_intent, 'refunded');
  else if (ev.type === 'charge.dispute.created' && o.payment_intent) await setStatus(o.payment_intent, 'refunded');
  else if (ev.type === 'charge.dispute.closed' && o.status === 'won' && o.payment_intent) await setStatus(o.payment_intent, 'paid');
  return reply({ received: true });
}

async function handle(req) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  await table();
  if (req.method === 'POST' && req.headers.get('Stripe-Signature')) return webhook(req);
  const u = await whoIs(req);
  if (req.method === 'GET') {
    if (!u) return reply({ open: false, everybody: everybody(), owned: [], coins: 0, glass: 0, on: 'cloudflare', money: /_live_/.test(env('STRIPE_KEY')) ? 'real' : 'pretend', ready: !missing().length, missing: missing() });
    const ses = new URL(req.url).searchParams.get('session');
    // back from paying: ask Stripe straight away, in case its note is late
    let note, got = false;
    if (ses && /^cs_[A-Za-z0-9_]+$/.test(ses) && mayShop(u)) {
      try {
        const s = await stripe('checkout/sessions/' + ses);
        if (s.client_reference_id === u.id) got = await record(s);
      } catch (e) { console.error(e); if (!isLive()) note = String(e.message || e); }
    }
    const open = mayShop(u);
    const list = (L) => open ? Object.entries(L).map(([id, x]) => ({ id, name: x.name, cents: x.cents, coins: x.coins })) : [];
    return reply({ open, note, got, test: open && !isLive(), only: open && !everybody(), ...(await account(u.id)).have, items: list(ITEMS), packs: list(PACKS), tasks: open ? TASKS : {} });
  }
  if (req.method !== 'POST') return reply({ error: 'Not allowed' }, 405);
  if (!u) return reply({ error: 'Sign in first.' }, 401);
  if (!mayShop(u)) return reply({ error: 'The shop is closed.' }, 403);
  const ask = (await req.json().catch(() => null)) || {}, id = String(ask.item), it = Object.hasOwn(SALE, id) ? SALE[id] : null;
  if (Array.isArray(ask.tasks)) return finish(u, ask.tasks.slice(0, 60));
  if (!it || (ask.pay === 'coins' && !Object.hasOwn(ITEMS, id))) return reply({ error: 'That is not for sale.' }, 400);
  if (ask.pay === 'coins') return spend(u, id, typeof ask.once === 'string' && /^[a-z0-9-]{8,40}$/.test(ask.once) ? 'press_' + ask.once : null);
  if (Object.hasOwn(ITEMS, id) && already(await account(u.id), id)) return reply({ error: 'You already own that.' }, 409);
  const s = await stripe('checkout/sessions', {
    mode: 'payment', client_reference_id: u.id, 'metadata[game]': 'bogkeeper', 'metadata[item]': id,
    'allowed_payment_method_types[0]': 'card', 'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(it.cents), 'line_items[0][price_data][product_data][name]': 'Bogkeeper: ' + it.name,
    'line_items[0][price_data][product_data][description]': it.about, 'payment_intent_data[description]': 'Bogkeeper: ' + it.name,
    'custom_text[submit][message]': 'An adult must make this purchase. You can ask for your money back within 21 days: see macroez.com/bogkeeper/shop.html',
    // Stripe can also be the seller itself (tax, disputes, 3.5% more). The account has that on by default; this shop sells for itself
    'managed_payments[enabled]': 'false',
    // a box for a discount code. Only codes made in the Stripe dashboard work
    allow_promotion_codes: 'true',
    success_url: PAGE + '?paid=1', cancel_url: PAGE + '?cancelled=1',
  });
  return reply({ id: s.id, url: s.url });
}

return async (req) => {
  try { return await handle(req); } catch (e) {
    // while only the tester can shop, say what went wrong; once everybody can, keep it short. Never a key, not even part of one
    const why = String(e.message || e).replace(/\b(sk|rk|pk|whsec)_[\w*]+/g, '$1_...');
    console.error(why);
    return reply({ error: 'Something went wrong. Nothing was charged by this step. ' + (everybody() ? 'Try again in a minute.' : 'The reason: ' + why) }, 500);
  }
};
}
let made = null; // the database whose table is known to be there

export default { fetch: (req, E) => shop(E)(req) };
