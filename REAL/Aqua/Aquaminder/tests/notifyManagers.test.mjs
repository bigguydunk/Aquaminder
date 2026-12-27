import test from 'node:test';
import assert from 'node:assert/strict';

process.env.SUPABASE_URL = 'https://supabase.test';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key';
process.env.RESEND_API_KEY = 're_test';

let emails;

// The real Supabase and Resend clients run against this fake server, so nothing leaves the machine.
globalThis.fetch = async (input, init) => {
  const url = new URL(input);
  const json = (status, body) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

  if (url.host === 'api.resend.com') {
    emails.push(JSON.parse(init.body));
    return json(200, { id: 'email-1' });
  }
  assert.equal(url.host, 'supabase.test');
  if (url.pathname === '/auth/v1/user') {
    const id = new Headers(init.headers).get('Authorization').replace('Bearer token-', '');
    return id === 'forged' ? json(403, { code: 'bad_jwt', msg: 'invalid JWT' }) : json(200, { id });
  }
  if (url.pathname === '/rest/v1/users') {
    if (url.searchParams.get('role') === 'eq.2') return json(200, [{ user_id: '11111111-1111-4111-8111-111111111111', username: 'Boss' }]);
    return url.searchParams.get('user_id') === 'eq.staff'
      ? json(200, { username: 'Real <b>Staff</b>' })
      : json(406, { code: 'PGRST116', message: 'no rows' });
  }
  if (url.pathname.startsWith('/auth/v1/admin/users/')) return json(200, { id: 'm', email: 'boss@example.test' });
  throw new Error(`Unexpected request: ${init.method} ${url}`);
};

// Imported after the fake fetch, because the module creates its clients on load.
const { default: handler } = await import('../api/notifyManagers.js');

const body = { akuarium_id: 1, penyakit_id: 2, jumlah_ikan_sakit: 3, disease_name: '<a href="https://evil.test">$& x</a>', added_by: 'Forged Name' };

async function call(authorization) {
  emails = [];
  const res = { status(code) { this.code = code; return this; }, json(b) { this.body = b; } };
  await handler({ method: 'POST', headers: { authorization }, body }, res);
  return res.code;
}

for (const [name, authorization, status] of [
  ['no token', undefined, 401],
  ['invalid token', 'Bearer token-forged', 401],
  ['caller without a users row', 'Bearer token-no-row', 403],
]) {
  test(`${name} gets ${status} and sends nothing`, async () => {
    assert.equal(await call(authorization), status);
    assert.equal(emails.length, 0);
  });
}

test('a logged-in user notifies managers with escaped text and their real name', async () => {
  assert.equal(await call('Bearer token-staff'), 200);
  assert.equal(emails.length, 1);
  assert.equal(emails[0].to, 'boss@example.test');
  assert.ok(!emails[0].html.includes('<a href="https://evil.test">'));
  assert.ok(emails[0].html.includes('&#60;a href=&#34;https://evil.test&#34;&#62;$&#38; x'));
  assert.ok(emails[0].html.includes('Real &#60;b&#62;Staff'));
  assert.ok(!emails[0].html.includes('Forged Name'));
});
