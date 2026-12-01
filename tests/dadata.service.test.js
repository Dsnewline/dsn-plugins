import assert from 'node:assert/strict';
import test from 'node:test';

import { DadataService } from '../plugins/dsn-plugin-dadata/src/services/dadata.service.js';

test('DaData suggestions send bounded requests with the server-side token', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return {
      ok: true,
      async json() { return { suggestions: [] }; },
    };
  };
  const service = new DadataService({ apiKey: 'secret-token' });
  assert.deepEqual(await service.suggestAddress('Москва', 3), { suggestions: [] });
  assert.equal(request.url, 'https://suggestions.dadata.ru/suggestions/api/4_1/rs/suggest/address');
  assert.equal(request.options.headers.Authorization, 'Token secret-token');
  assert.equal(request.options.redirect, 'error');
  assert.deepEqual(JSON.parse(request.options.body), { query: 'Москва', count: 3 });
});

test('DaData rejects invalid arguments before making a network request', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error('unexpected request'); };
  const service = new DadataService({ apiKey: 'secret-token' });
  await assert.rejects(service.suggestAddress('', 1), /Query is required/);
  await assert.rejects(service.suggestAddress('Москва', 21), /Invalid suggestions count/);
  assert.throws(() => service.findCompany('123'), /Invalid INN/);
  assert.throws(() => service.findBank('123'), /Invalid BIC/);
  assert.equal(called, false);
});

test('DaData does not turn a rejected upstream response into success', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async () => ({ ok: false, status: 503 });
  const service = new DadataService({ apiKey: 'secret-token' });
  await assert.rejects(service.suggestAddress('Москва'), /DaData API error: 503/);
});
