const { test } = require('node:test');
const assert = require('node:assert/strict');

// Only a demo emulator project. Do not run against a remote database.
const base = 'http://127.0.0.1:9000';
const namespace = 'demo-rsvp-default-rtdb';
const id = 'synthetic-' + Date.now();
async function request(path, method = 'GET', value) {
  return fetch(base + '/' + path + '.json?ns=' + namespace, {
    method, headers: { 'Content-Type': 'application/json' },
    body: value === undefined ? undefined : JSON.stringify(value)
  });
}
test('rules: valid create; no public read, update, deletion or invalid create', async () => {
  const path = 'convidados/' + id;
  assert.equal((await request(path, 'PUT', 'Pessoa fictícia')).status, 200);
  assert.equal((await request('convidados')).status, 401);
  assert.equal((await request(path)).status, 401);
  assert.equal((await request(path, 'PUT', 'Outro nome')).status, 401);
  assert.equal((await request(path, 'DELETE')).status, 401);
  for (const [index, value] of ['', ' ', '   ', '\t\r\n', '123', 123, 'x'.repeat(101), { name: 'Pessoa' }].entries()) {
    assert.equal((await request(path + '-' + index, 'PUT', value)).status, 401);
  }
  assert.equal((await request('fora', 'PUT', 'Pessoa')).status, 401);
  assert.equal((await request('convidados', 'DELETE')).status, 401);
  assert.equal((await request(path + '/nested', 'PUT', 'Pessoa')).status, 401);
});
