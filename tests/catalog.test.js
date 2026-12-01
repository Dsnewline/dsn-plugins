import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const catalog = JSON.parse(await readFile(new URL('../registry/index.json', import.meta.url), 'utf8'));

test('catalog entries have unique IDs, keys and valid compatibility metadata', () => {
  assert.equal(catalog.schemaVersion, 1);
  const ids = new Set();
  const keys = new Set();
  for (const plugin of catalog.plugins) {
    assert.match(plugin.id, /^[a-z][a-z0-9_-]*(\.[a-z][a-z0-9_-]*)+$/);
    assert.match(plugin.version, /^\d+\.\d+\.\d+$/);
    assert.match(plugin.packageName, /^(@dsnewline\/)?[a-z0-9-]+$/);
    assert.equal(plugin.compatibility.pluginApi, 1);
    assert.ok(plugin.dependencies && typeof plugin.dependencies === 'object');
    assert.ok(plugin.verification.checksum);
    assert.ok(plugin.verification.signature);
    assert.equal(ids.has(plugin.id), false);
    assert.equal(keys.has(plugin.key), false);
    ids.add(plugin.id);
    keys.add(plugin.key);
  }
});

test('DaData catalog permissions and configuration are explicit', () => {
  const dadata = catalog.plugins.find(plugin => plugin.key === 'dadata');
  assert.ok(dadata);
  assert.ok(dadata.permissions.network.includes('suggestions.dadata.ru'));
  assert.ok(dadata.permissions.secrets.includes('DADATA_API_KEY'));
  assert.ok(dadata.configuration.some(field => field.key === 'DADATA_API_KEY' && field.type === 'secret'));
});
