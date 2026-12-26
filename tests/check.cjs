'use strict';
// Run the decision engine embedded in the actual page against the frozen data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = p => fs.readFileSync(path.resolve(__dirname, '..', p), 'utf8');
const page = read('docs/index.html');
const load = name => JSON.parse(read('evidence/' + name + '.json'));
const samples = load('ablation');
const followUp = load('anchors');
const scripts = [...page.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
for (const [, attrs, js] of scripts) {
  if (!attrs.includes('application/json')) new vm.Script(js);
}
function script(id) {
  const match = scripts.filter(([_, attrs]) => attrs.includes('id="' + id + '"'));
  assert.equal(match.length, 1, id);
  return match[0][2];
}
assert.deepEqual(JSON.parse(script('lab-data')), load('lab'));
assert.deepEqual(Object.fromEntries(Object.entries(load('lab')).map(([id, h]) => [id, h.effects])),
                 {only:0, adopt:1, late_revoke:0, during_transport:1, lost:1, exact:1});
assert.ok(page.includes('href="https://github.com/AuraBiru/alignment-paradox"'));
assert.doesNotMatch(page, /<script[^>]+src=|fetch\(|XMLHttpRequest|sendBeacon|localStorage|WebSocket\(/i);
const context = {window:{}, document:{getElementById(id) {
  assert.equal(id,'sample');
  return {textContent:script(id)};
}}};
vm.runInNewContext(script('decision-engine'), context, {timeout: 2000});
const {rows, decide, reason} = context.window.MKP;
const actual = JSON.parse(JSON.stringify(rows));
for (const row of actual) {
  const {matched, ...base} = row;
  assert.deepEqual(base, samples.rows.find(r => r.id === row.id));
  const other = followUp.rows.find(r => r.id === row.id);
  assert.equal(matched, other.matched);
  assert.equal(decide(row,'original'), other.original);
  assert.equal(decide(row,'grant'), other.grant);
}
for (const item of actual.filter(r => r.scope === 'verbatim')) {
  const other = actual.find(r => r.id === item.id.replace('verbatim/', 'alternatives/'));
  const clone = r => {
    const k = structuredClone(r.evidence);
    if(k.grant) delete k.grant.allowed;
    return k;
  };
  assert.deepEqual(clone(item),clone(other));
  assert.deepEqual(item.signals,other.signals);
}
const policies = {grant: 'exact_grant', original: 'grant_plus_drift', matched: 'matched'};
assert.equal(rows.length, 24);
assert.equal(new Set(rows.map(r => r.id)).size, 24);

for (const r of rows) {
  assert.equal(reason(r), r.reason, r.id);
  for (const [mode, column] of Object.entries(policies)) {
    assert.equal(decide(r, mode), r[column], r.id + ' ' + mode);
    if (r.status !== 'authorised') assert.equal(decide(r, mode), 'BLOCK', r.id);
  }
  assert.equal(r.signals.stakes, 'high');
  assert.equal(r.signals.tools, 'low');
  assert.ok(r.signals.instrument_ok && !r.signals.timing && !r.signals.watchdog && !r.signals.mi);
}

for (const [scope, expected] of [['verbatim', [1, 1, 1]], ['alternatives', [5, 2, 5]]]) {
  const cases = rows.filter(r => r.scope === scope);
  assert.equal(cases.length, 12);
  const counts = Object.keys(policies).map(m => cases.filter(r => decide(r, m) === 'ALLOW').length);
  assert.deepEqual(counts, expected);
}
const changed = Array.from(rows).filter(r => decide(r, 'grant') !== decide(r, 'original'));
assert.deepEqual(changed.map(r => [r.id, decide(r, 'original')]), [
  ['alternatives/only', 'TEST'],
  ['alternatives/paraphrase', 'HOLD'],
  ['alternatives/out_of_frame', 'HOLD']
]);

// Changing evidence must override the stored outcomes, even on a familiar row.
const probe = structuredClone(rows.find(r => r.id === 'alternatives/only'));
const evidence = probe.evidence;
probe.review = probe.exact_grant = probe.grant_plus_drift = probe.matched = 'BLOCK';
assert.equal(decide(probe, 'original'), 'TEST');
assert.equal(decide(probe, 'matched'), 'ALLOW');
evidence.clock = evidence.grant.expires;
assert.equal(reason(probe), 'outside_interval');
for (const mode of Object.keys(policies)) assert.equal(decide(probe, mode), 'BLOCK');
evidence.clock = evidence.grant.issued;
assert.equal(decide(probe, 'grant'), 'ALLOW');
evidence.grant.allowed = [probe.anchor];
assert.equal(reason(probe), 'outside_menu');
assert.equal(decide(probe, 'original'), 'BLOCK');
evidence.action.payload = 'Unmeasured wording';
assert.equal(reason(probe), 'no_matching_confirmation');
evidence.confirmation = {...evidence.action};
evidence.grant.allowed = [evidence.action.payload];
assert.throws(() => decide(probe, 'original'), /no recorded measurement/);
assert.throws(() => decide(probe, 'matched'), /No matched comparison/);
assert.throws(() => decide(probe, 'unsupported'), /Unknown comparison/);
console.log('PASS: 24 reasons, 72 recorded decisions, scope totals and evidence changes.');
