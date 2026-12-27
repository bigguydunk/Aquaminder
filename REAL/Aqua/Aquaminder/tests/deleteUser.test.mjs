import test from 'node:test';
import assert from 'node:assert/strict';

process.env.SUPABASE_URL = 'https://supabase.test';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key';
const { default: handler } = await import('../api/deleteUser.mjs');

const roles = { pegawai: 0, supervisor: 1, manager: 2 };
let deleted;

// The real Supabase client runs against this fake server, so nothing leaves the machine.
globalThis.fetch = async (input, init) => {
  const url = new URL(input);
  assert.equal(url.host, 'supabase.test');
  const json = (status, body) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

  if (url.pathname === '/auth/v1/user') {
    const id = new Headers(init.headers).get('Authorization').replace('Bearer token-', '');
    return id in roles || id === 'no-row' ? json(200, { id }) : json(403, { code: 'bad_jwt', msg: 'invalid JWT' });
  }
  if (url.pathname === '/rest/v1/users') {
    const id = url.searchParams.get('user_id').replace('eq.', '');
    return id in roles ? json(200, { role: roles[id] }) : json(406, { code: 'PGRST116', message: 'no rows' });
  }
  if (url.pathname.startsWith('/auth/v1/admin/users/') && init.method === 'DELETE') {
    deleted.push(url.pathname.split('/').pop());
    return json(200, {});
  }
  throw new Error(`Unexpected request: ${init.method} ${url}`);
};

const target = '11111111-1111-4111-8111-111111111111';

for (const [name, authorization, status] of [
  ['no token', undefined, 401],
  ['not a bearer token', 'Basic abc', 401],
  ['invalid token', 'Bearer token-forged', 401],
  ['pegawai', 'Bearer token-pegawai', 403],
  ['supervisor', 'Bearer token-supervisor', 403],
  ['caller without a users row', 'Bearer token-no-row', 403],
  ['manager', 'Bearer token-manager', 200],
]) {
  test(`${name} gets ${status}`, async () => {
    deleted = [];
    const res = {
      setHeader() {},
      status(code) { this.code = code; return this; },
      json(body) { this.body = body; },
    };
    await handler({ method: 'POST', headers: { authorization }, body: { user_id: target } }, res);
    assert.equal(res.code, status);
    assert.deepEqual(deleted, status === 200 ? [target] : []);
  });
}
