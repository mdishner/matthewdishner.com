// STRUMBLE SYNC: keeps one person's Strumble settings the same on every device.
// A Cloudflare Worker with a D1 database. The page sends its changes and gets back everything saved, in one request.
// A profile is a name plus a long random key. The key lives in the person's private link, and only its hash is stored.
// Profiles are added by hand (see README.md), so strangers can't store anything here.
const HOMES = ['https://matthewdishner.com', 'https://www.matthewdishner.com'];
const KEY = /^(key|minor|sev|label|lefty|roots|genres|lean|capo|chord:[\w|.+-]{1,60})$/;

const hash = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = { 'Vary': 'Origin', 'Cache-Control': 'no-store' };
    if (HOMES.includes(origin) || (env.TEST_ORIGIN && origin === env.TEST_ORIGIN)) Object.assign(headers, {
      'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400',
    });
    const say = (status, body) => Response.json(body, { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return say(405, { error: 'Use POST' });

    const key = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
    const id = await hash(key);
    const who = key && await env.DB.prepare('SELECT name FROM profiles WHERE id = ?').bind(id).first();
    if (!who) return say(401, { error: 'No such profile' });

    const text = await request.text();
    if (text.length > 60000) return say(413, { error: 'Too much' });
    let changes;
    try { changes = Object.entries(JSON.parse(text).changes); } catch { return say(400, { error: 'Not readable' }); }
    if (changes.length > 1500 || changes.some(([k, v]) => !KEY.test(k) || !(v === null || (typeof v === 'string' && v.length <= 200)))) return say(400, { error: 'Not a Strumble setting' });

    // One row per setting, so two devices changing different things never undo each other. null takes a setting away.
    const list = changes.map(([k, v]) => ({ k, v }));
    const steps = [];
    if (list.length) {
      const json = JSON.stringify(list);
      steps.push(
        env.DB.prepare(`DELETE FROM settings WHERE id = ?1 AND k IN (SELECT value ->> 'k' FROM json_each(?2) WHERE value ->> 'v' IS NULL)`).bind(id, json),
        env.DB.prepare(`INSERT INTO settings (id, k, v) SELECT ?1, value ->> 'k', value ->> 'v' FROM json_each(?2) WHERE value ->> 'v' IS NOT NULL ON CONFLICT (id, k) DO UPDATE SET v = excluded.v`).bind(id, json));
    }
    steps.push(env.DB.prepare('SELECT k, v FROM settings WHERE id = ?').bind(id));
    const { results } = (await env.DB.batch(steps)).at(-1);
    return say(200, { name: who.name, settings: Object.fromEntries(results.map(r => [r.k, r.v])) });
  },
};
