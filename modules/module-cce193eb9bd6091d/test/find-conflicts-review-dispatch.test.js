// @spec modules/module-cce193eb9bd6091d/specs/conflict-detection/spec-conflicts.md
"use strict";

const assert = require( "assert" );
const { aReviewDispatch } = require( "../scripts/find-conflicts-report.js" );

// @proves s-6zq3hc
// @proves s-6yh3bx
// @proves s-avykac
// @proves s-v7ca4r
// @proves s-hr7p9x
// @proves s-1oc3uc
// @proves s-y6b91m
// @proves s-adm6xl
/* {#ut-0elh04} */ test( "review dispatch defines the reviewer and coordinator loop", () => {
  assert.strictEqual( aReviewDispatch.required, true );
  assert.strictEqual( aReviewDispatch.agent, "conflict-reviewer" );
  assert.strictEqual( aReviewDispatch.count_command,
    "concord find-conflicts --count" );
  assert.strictEqual( aReviewDispatch.reviewer_start_command,
    "concord find-conflicts --nextreview" );
  assert.strictEqual( aReviewDispatch.remaining_count_field, "remaining_count" );
  assert.deepStrictEqual( aReviewDispatch.worker_report, [
    "candidate_id", "verdict", "remaining_count", "reason", "evidence",
    "recommended_next_step"
  ]);
  assert.deepStrictEqual( aReviewDispatch.verdict_rules, {
    incorrect: "Both claims can be true.",
    confirmed_conflict: "The claims cannot both be true.",
    inconclusive: "Evidence is insufficient or the candidate is stale."
  });
  assert.match( aReviewDispatch.instructions,
    /each conflict-reviewer must run reviewer_start_command at startup/i );
  assert.match( aReviewDispatch.instructions,
    /before returning a verdict, the reviewer compares each claim's scope and conditions against the shared implementation or test evidence/i );
  assert.match( aReviewDispatch.instructions,
    /never inspect or edit spec-conflicts\.json manually/i );
  assert.match( aReviewDispatch.coordination,
    /workers do not edit project files or update spec-conflicts\.json/i );
  assert.ok( aReviewDispatch.loop.some(( sLine ) => /wait for all launched reviewers/i.test( sLine )));
  assert.ok( aReviewDispatch.loop.some(( sLine ) => /record completed verdicts/i.test( sLine )));
  assert.ok( aReviewDispatch.loop.some(( sLine ) => /while the count is greater than zero/i.test( sLine )));
  assert.ok( aReviewDispatch.loop.some(( sLine ) => /mark a candidate incorrect when both claims can be true, or open when the reviewer confirms an unresolved conflict; then follow next_command/i.test( sLine )));
});
