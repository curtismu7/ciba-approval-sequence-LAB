import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const brandMod = () => import(pathToFileUrl(path.join(root, 'server/src/brand/airlineBrand.js')));

test('the files the standalone rules ask for are present', () => {
  for (const f of ['README.md', 'CLAUDE.md', 'LICENSE', 'Dockerfile', 'docker-compose.yml', '.github/workflows/ci.yml', 'docs/talk-track.md', 'docs/shelf-entry.json', 'content-pack.json', 'scripts/doctor.mjs', 'scripts/reset.mjs', 'test/kit/demo-kit-conformance.mjs']) {
    assert.ok(fs.existsSync(path.join(root, f)), f);
  }
});

test('the shelf entry is valid and portable: relative composeFile, loopback url, health path', () => {
  const e = JSON.parse(read('docs/shelf-entry.json')).demos[0];
  assert.equal(e.id, 'ciba-approval-sequence');
  assert.equal(e.kind, 'Demo');
  assert.equal(e.healthPath, '/api/health');
  assert.match(e.url, /^http:\/\/localhost:78\d\d$/);
  assert.ok(!path.isAbsolute(e.composeFile), 'composeFile must be relative or a placeholder');
  assert.ok(!/\/Users\//.test(JSON.stringify(e)), 'no absolute home path');
  // tags only from the demo shelf's registered tag list (sibling checkout; skipped when it is absent, e.g. in CI)
  const tagsFile = new URL('../../demo-shelf-LAB/data/tags.json', import.meta.url);
  if (fs.existsSync(tagsFile)) {
    const tags = new Set(JSON.parse(fs.readFileSync(tagsFile, 'utf8')).groups.flatMap((g) => g.tags.map((t) => t.id)));
    for (const t of e.tags || []) assert.ok(tags.has(t), `tag ${t} not registered`);
  }
});

test('docs/talk-track.md is exactly what the web talk-track data renders (no drift, {{cast}} filled with the default cast)', async () => {
  const { TALK } = await import(pathToFileUrl(path.join(root, 'web/src/talkTrack.js')));
  const { loadCast, fillDeep } = await import(pathToFileUrl(path.join(root, 'server/src/cast.js')));
  const rendered = [
    '# Talk track',
    '',
    '<!-- Generated from web/src/talkTrack.js by `npm run talk-track`. Do not edit by hand. -->',
    '',
    ...fillDeep(TALK, loadCast(null)).flatMap((t) => [`## ${t.title}`, '', t.say, '']),
  ].join('\n');
  assert.equal(read('docs/talk-track.md'), rendered, 'stale docs/talk-track.md: run npm run talk-track');
  // the raw {{cast}} tokens never reach the doc
  assert.ok(!read('docs/talk-track.md').includes('{{'));
  // the web App uses the same data module, not its own copy
  const app = read('web/src/App.jsx');
  assert.match(app, /import \{ TALK \} from "\.\/talkTrack"/);
  assert.doesNotMatch(app, /say-first/);
});

test('the cast: four vertical packs (airlines is the default), every {{cast}} token defined, customer.config values are bounded', async () => {
  const castMod = await import(pathToFileUrl(path.join(root, 'server/src/cast.js')));
  const { TALK } = await import(pathToFileUrl(path.join(root, 'web/src/talkTrack.js')));
  assert.deepEqual(Object.keys(castMod.VERTICALS).sort(), ['airlines', 'finance', 'health', 'retail']);
  assert.equal(castMod.DEFAULT_VERTICAL, 'airlines');
  const { AIRLINE } = await brandMod();
  assert.equal(castMod.loadCast(null).castBrand, AIRLINE.name, 'a fresh run with no config is the shared airline brand');
  assert.equal(castMod.loadCast(null).castHost, AIRLINE.host);
  for (const v of Object.keys(castMod.VERTICALS)) {
    const cast = castMod.loadCast(null, v);
    assert.deepEqual(castMod.unfilled(TALK.map((t) => t.say).join(' '), cast), [], v);
  }
  // a hostile customer.config value never reaches the cast: no URL, no host, bounded length
  const os = await import('node:os');
  const tmp = path.join(os.tmpdir(), `cibalab-cast-${process.pid}.json`);
  fs.writeFileSync(tmp, JSON.stringify({ cast: { brand: 'Evil <script> Industries', host: 'real-tenant.pingone.com', agentId: 'x'.repeat(200) } }));
  const cast = castMod.loadCast(tmp, 'finance');
  fs.rmSync(tmp, { force: true });
  assert.ok(!JSON.stringify(cast).includes('real-tenant'), 'real host refused');
  assert.ok(cast.castBrand.length <= 40, 'brand bounded');
  assert.ok(cast.castAgentId.length <= 40, 'agentId bounded');
  assert.equal(cast.castHost, 'fabrikam', 'bad host keeps the pack default');
});

test('an unknown or older vertical id keeps working: unknown falls back to airlines, finance/retail/health render their own brand', async () => {
  const castMod = await import(pathToFileUrl(path.join(root, 'server/src/cast.js')));
  assert.equal(castMod.verticalFrom('nonsense'), 'airlines');
  assert.equal(castMod.verticalFrom(undefined), 'airlines');
  assert.equal(castMod.verticalFrom('__proto__'), 'airlines');
  const { AIRLINE } = await brandMod();
  assert.equal(castMod.loadCast(null, castMod.verticalFrom('nonsense')).castBrand, AIRLINE.name);
  assert.equal(castMod.loadCast(null, 'finance').castBrand, 'Fabrikam Bank');
  assert.equal(castMod.loadCast(null, 'retail').castBrand, 'Northwind Retail');
  assert.equal(castMod.loadCast(null, 'health').castBrand, 'Contoso Health');
});

test('retired names: the airline run (cast, filled talk track, diagram data, content pack, generated doc) names no earlier brand', async () => {
  const castMod = await import(pathToFileUrl(path.join(root, 'server/src/cast.js')));
  const { TALK } = await import(pathToFileUrl(path.join(root, 'web/src/talkTrack.js')));
  const diagram = await import(pathToFileUrl(path.join(root, 'server/src/data/cibaApprovalSequence.js')));
  const cast = castMod.loadCast(null, 'airlines');
  const rendered = JSON.stringify({ cast, talk: castMod.fillDeep(TALK, cast), diagram: Object.fromEntries(Object.entries(diagram)) })
    + read('content-pack.json') + read('docs/talk-track.md');
  const retired = ['Meridian Air', 'Meridian Journeys', 'Skyline Air', 'Northwind', 'Contoso', 'Tessera Travel', 'Fabrikam', 'Harbor', 'Vellum', 'payments-agent', 'orders-agent', 'claims-agent'];
  for (const name of retired) assert.ok(!rendered.toLowerCase().includes(name.toLowerCase()), `retired name in the airline run: ${name}`);
  const { AIRLINE, findRetiredNames } = await brandMod();
  assert.deepEqual(findRetiredNames(rendered), [], 'no retired airline name (shared list) in the airline run');
  assert.ok(rendered.includes(AIRLINE.name), 'the airline run names the shared brand');
  assert.match(rendered, /passenger-chat-agent/);
});

test('a colleague\'s customer.config.json brand still wins over the shared default (their override)', async () => {
  const castMod = await import(pathToFileUrl(path.join(root, 'server/src/cast.js')));
  const { RETIRED_AIRLINE_NAMES } = await brandMod();
  const os = await import('node:os');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cibalab-'));
  const tmp = path.join(dir, 'customer.config.json');
  const older = RETIRED_AIRLINE_NAMES[0]; // an older brand a colleague may still have in their own config
  let cast;
  try {
    fs.writeFileSync(tmp, JSON.stringify({ cast: { brand: older } }));
    cast = castMod.loadCast(tmp);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  assert.equal(cast.castBrand, older);
  assert.equal(cast.castAgentId, 'passenger-chat-agent', 'the rest of the airline pack stays');
});

test('customer.config.example.json names the shared airline brand (a JSON file cannot import it)', async () => {
  const { AIRLINE } = await brandMod();
  const example = JSON.parse(read('customer.config.example.json'));
  assert.equal(example.cast.brand, AIRLINE.name);
  assert.equal(example.cast.host, AIRLINE.host);
});

test('content-pack.json is exactly what the builder makes (no drift)', async () => {
  const { buildPack } = await import(pathToFileUrl(path.join(root, 'scripts/build-content-pack.mjs')));
  const committed = JSON.parse(read('content-pack.json'));
  assert.deepEqual(committed, buildPack());
});

test('the content pack teaches the real phases: 4 stories, every card story exists, hosts are .example', async () => {
  const pack = JSON.parse(read('content-pack.json'));
  assert.equal(pack.stories.length, 4);
  const ids = new Set(pack.stories.map((s) => s.id));
  for (const c of pack.cards) if (c.story) assert.ok(ids.has(c.story), c.id);
  assert.ok(!/https?:\/\/(?!(www\.|openid\.net))/.test(JSON.stringify(pack).replaceAll('https://openid.net/specs/openid-client-initiated-backchannel-authentication-core-1_0.html', '').replaceAll('https://www.rfc-editor.org/rfc/rfc8693', '').replaceAll('https://www.rfc-editor.org/rfc/rfc6749', '').replaceAll('http://localhost:7834', '')), 'only spec links and localhost');
});

test('final-UI local styles retain readable navy-shell selection and a 13px diagram floor', () => {
  const app = read('web/src/app.css');
  const rules = [...app.matchAll(/\.shell-bar \.seg button[^\{]+\{([^}]+)\}/g)].map((m) => m[1]).join('\n');
  assert.match(rules, /background-color: var\(--box-blue\)/);
  assert.match(rules, /color: var\(--on-box\)/);
  assert.doesNotMatch(rules, /background:\s*var\(--accent\)/);
  const files = ['SequenceFlowDiagram.css', 'DiagramReel.css', 'DiagramStepBar.css', 'SequenceActorHeader.css', 'diagram/DiagramControls.css', 'diagram/StepTimeSelector.css'];
  const css = files.map((f) => read(`web/src/components/${f}`)).join('\n');
  for (const match of css.matchAll(/font-size:\s*([\d.]+)(px|rem)/g)) {
    const px = Number(match[1]) * (match[2] === 'rem' ? 16 : 1);
    assert.ok(px >= 13, `undersized diagram text: ${match[0]}`);
  }
  assert.doesNotMatch(css, /border-left(?:-width)?:\s*(?:[2-9](?:\.\d+)?px|\d{2,}px)/);
});

test('th-bridge stays byte-identical to its regenerated pin', async () => {
  const { createHash } = await import('node:crypto');
  const actual = createHash('sha256').update(fs.readFileSync(path.join(root, 'web/src/th-bridge.css'))).digest('hex');
  assert.equal(read('web/src/th-bridge.css.sha256').trim(), `${actual}  th-bridge.css`);
});

test('every CI test step uses the immutable canonical stylesheet URL', () => {
  const ci = read('.github/workflows/ci.yml');
  assert.match(ci, /STANDALONE_UI_CANONICAL_URL=https:\/\/raw\.githubusercontent\.com\/curtismu7\/AI-DEMO-Standalone\/cfa32d4e3d90d921bd0cdf3a873e3084ac766dda\/shared\/standalone-ui\.css npm test/);
});

test('every app diagram colour comes from the canonical bridge or a role token', () => {
  const bridge = read('web/src/th-bridge.css');
  const tokens = read('web/src/tokens.css');
  const css = ['SequenceFlowDiagram.css', 'DiagramReel.css', 'DiagramStepBar.css', 'SequenceActorHeader.css', 'diagram/DiagramControls.css', 'diagram/StepTimeSelector.css'].map((f) => read(`web/src/components/${f}`)).join('\n');
  const used = new Set([...css.matchAll(/var\((--th-[a-z-]+)/g)].map((m) => m[1]));
  for (const token of used) assert.ok(bridge.includes(`${token}:`) || tokens.includes(`${token}:`), token);
  assert.doesNotMatch(css + tokens, /var\(--th-[a-z-]+-(?:lt|dk)\)/);
  assert.match(css, /var\(--sfx-label-ink\)/);
  assert.match(css, /var\(--sfx-disc-ink\)/);
});

function pathToFileUrl(p) {
  return `file://${p}`;
}
