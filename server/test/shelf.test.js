import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withServer } from './helpers.js';

// GET /api/shelf feeds the header's Shelf link (shared/shelf-link-server): SHELF_URL, trailing slash trimmed; null when unset.
test('GET /api/shelf answers the Demo Shelf URL from SHELF_URL', async () => {
  await withServer(async (url) => {
    const r = await fetch(`${url}/api/shelf`);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await r.json(), { shelfUrl: 'https://shelf.example:8443/demo-shelf' });
  }, { env: { SHELF_URL: 'https://shelf.example:8443/demo-shelf/' } });
});

test('GET /api/shelf answers null when SHELF_URL is unset', async () => {
  await withServer(async (url) => {
    const r = await fetch(`${url}/api/shelf`);
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { shelfUrl: null });
  }, { env: {} });
});
