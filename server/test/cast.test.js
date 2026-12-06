import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withServer } from './helpers.js';
import { AIRLINE } from '../src/brand/airlineBrand.js';

const getJson = async (url, p) => {
  const r = await fetch(`${url}${p}`);
  assert.equal(r.status, 200);
  return r.json();
};

test('the default story is the shared airline brand (AIRLINE.name): /api/talk-track and /api/diagram carry the airlines cast and no earlier brand', async () => {
  await withServer(async (url) => {
    const talk = await getJson(url, '/api/talk-track');
    assert.equal(talk.cast.castBrand, AIRLINE.name);
    assert.equal(talk.cast.castHost, AIRLINE.host);
    assert.equal(talk.cast.castAgentId, 'passenger-chat-agent');
    assert.deepEqual([...talk.verticals].sort(), ['airlines', 'finance', 'health', 'retail']);
    const text = JSON.stringify(talk.talk);
    assert.ok(text.includes(AIRLINE.name), 'the filled talk track names the airline');
    assert.ok(!/\{\{/.test(text), 'no raw token reaches the page');
    for (const old of ['Fabrikam', 'Northwind', 'Contoso', 'Harbor', 'Vellum', 'Meridian Air', 'payments-agent']) assert.ok(!text.includes(old), old);
    assert.equal((await getJson(url, '/api/diagram')).cast.castBrand, AIRLINE.name);
  });
});

test('an unknown ?vertical= falls back to the airline default; the older packs still answer when asked for', async () => {
  await withServer(async (url) => {
    assert.equal((await getJson(url, '/api/talk-track?vertical=nonsense')).cast.castBrand, AIRLINE.name);
    assert.equal((await getJson(url, '/api/talk-track?vertical=airlines')).cast.castBrand, AIRLINE.name);
    assert.equal((await getJson(url, '/api/talk-track?vertical=finance')).cast.castBrand, 'Fabrikam Bank');
    assert.equal((await getJson(url, '/api/talk-track?vertical=retail')).cast.castBrand, 'Northwind Retail');
    assert.equal((await getJson(url, '/api/talk-track?vertical=health')).cast.castBrand, 'Contoso Health');
  });
});
