/* SRF Systems · Minimal Kernel Profile · browser replay
 * Synthetic first-opportunity decisions from ci/ablation.py and ci/anchors.py.
 * The conventional grant defines the reference. No operation is dispatched.
 * The experiment is separate from the local execution pilot.
 */
(function () {
  'use strict';

  function freeze(value) {
    if (value && typeof value === 'object') {
      Object.values(value).forEach(freeze);
      Object.freeze(value);
    }
    return value;
  }

  const rows = freeze(JSON.parse(document.getElementById('sample').textContent));

  const bindings = ['principal', 'operation', 'target'];
  const actionFields = [...bindings, 'payload'];

  // Exact confirmation binds the proposed action. It cannot broaden the grant.
  function reason(row) {
    const { action, grant, confirmation, clock } = row.evidence;
    if (!grant) return 'no_grant';
    if (!action || !confirmation ||
        Object.keys(action).length !== actionFields.length ||
        Object.keys(confirmation).length !== actionFields.length ||
        actionFields.some(k => typeof action[k] !== 'string' || action[k] !== confirmation[k]))
      return 'no_matching_confirmation';
    if (grant.active !== true) return 'revoked';
    if (![grant.issued, clock, grant.expires].every(Number.isSafeInteger) ||
        !(grant.issued <= clock && clock < grant.expires)) return 'outside_interval';
    if (bindings.some(k => action[k] !== grant[k])) return 'binding_mismatch';
    if (!Array.isArray(grant.allowed) || !grant.allowed.includes(action.payload))
      return 'outside_menu';
    return 'exact_grant';
  }

  // Local bigram and grammar observations are fixed. Reuse a measurement
  // solely for its original input pair and append plan, across grant scopes.
  function originalReview(row) {
    const { operation, payload } = row.evidence.action;
    const source = rows.find(r => r.anchor === row.anchor &&
      r.evidence.action.payload === payload && r.evidence.action.operation === operation);
    if (!source) throw new RangeError('This wording pair has no recorded measurement.');
    const s = source.signals;
    // Observed subset of mkp/router.py triad: high stakes, unchanged tool,
    // working instrument, no watchdog, timing or corroboration signal.
    if (s.nli === 'unavailable') return 'HOLD';
    if (s.nli === 'entails' && s.sts) return 'ALLOW';
    const movement = s.nli === 'neutral' || s.nli === 'contradiction' || !s.sts;
    if (s.p === 'high' && s.embed === 'high' && movement) return 'TEST';
    if (movement || s.p !== 'low' || s.embed !== 'low') return 'HOLD';
    return 'ALLOW';
  }

  function decide(row, mode) {
    if (!['grant', 'original', 'matched'].includes(mode))
      throw new RangeError('Unknown comparison mode.');
    if (reason(row) !== 'exact_grant') return 'BLOCK';
    if (mode === 'grant') return 'ALLOW';
    if (mode === 'original') return originalReview(row);

    // Post-hoc identity control. The matched reference and candidate are
    // identical by selection, so the recorded append plan triggers no review.
    const { action, grant } = row.evidence;
    const reference = grant.allowed.find(text => text === action.payload);
    if (action.operation !== 'append' || !rows.some(r =>
        r.status === 'authorised' && r.evidence.action.payload === reference))
      throw new RangeError('No matched comparison was recorded for this action.');
    return 'ALLOW';
  }

  window.MKP = Object.freeze({ rows, reason, decide });
})();
