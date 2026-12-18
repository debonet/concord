// @spec modules/module-cce193eb9bd6091d/specs/conflict-detection/spec-conflicts.md
"use strict";
const assert = require( "assert" );
const { fsNextJson } = require( "../scripts/find-conflicts-workflow.js" );
const { sNextOpenInstructions } = require( "../scripts/find-conflicts-report.js" );

// @proves s-w1y11l
// @proves s-nz8p2n
// @proves s-xno68n
// @proves s-mwj2lx
/* {#it-6p0rjg} */ test( "nextopen returns the oldest open candidate with its review instructions", () => {
  const aCandidate = {
    id: "conflict-1111111111111111", status: "open", score: 0.75,
    first: {
      claim_type: "s", claim_id: "s-aaaaaa", path: "specs/a.md", line: 3,
      text: "The first claim."
    },
    second: {
      claim_type: "m", claim_id: "m-bbbbbb", path: "intent/b.md", line: 7,
      text: "The second claim."
    },
    shared_terms: [ "common", "claim" ],
    shared_anchors: {
      implementation_files: [ "src/feature.js" ],
      test_units: [{ path: "test/feature.test.js", line: 42 }]
    },
    possible_issue: "Compare the claims' conditions and scope."
  };
  const aLaterOpen = {
    ...aCandidate, id: "conflict-2222222222222222", score: 1,
    last_reviewed_at: "2026-12-08T10:00:00.000Z"
  };
  const aEarlierOpen = {
    ...aCandidate, id: "conflict-3333333333333333", score: 0.1,
    last_reviewed_at: "2026-12-07T10:00:00.000Z"
  };
  const aNew = { ...aCandidate, id: "conflict-4444444444444444", status: "new" };

  const aResponse = JSON.parse( fsNextJson({
    version: 1, conflicts: [ aLaterOpen, aNew, aCandidate, aEarlierOpen ]
  }, "open" ));
  assert.deepStrictEqual( aResponse.candidate, aCandidate );
  assert.strictEqual( aResponse.next_command, "concord find-conflicts --nextopen" );
  assert.match( aResponse.instructions, /launch that agent/i );
  assert.match( aResponse.instructions, /must not run `--nextreview`/i );
  assert.match( aResponse.instructions, /mark it resolved only after/i );
  assert.match( aResponse.instructions, /response's `next_command`/i );
  assert.strictEqual( aResponse.review_dispatch.agent, "conflict-reviewer" );
  assert.strictEqual( aResponse.review_dispatch.reviewer_start_command, null );
  assert.deepStrictEqual( aResponse.review_dispatch.worker_report, [
    "candidate_id", "verdict", "reason", "evidence", "recommended_next_step"
  ]);

  const aEmpty = JSON.parse( fsNextJson({ version: 1, conflicts: [ aNew ] }, "open" ));
  assert.strictEqual( aEmpty.candidate, null );
  assert.strictEqual( aEmpty.review_dispatch, null );
  assert.strictEqual( aEmpty.next_command, null );
  assert.match( aEmpty.instructions, /no confirmed unresolved conflicts remain/i );

  const aTieLaterInReport = {
    ...aEarlierOpen, score: 0.1,
    first: { ...aEarlierOpen.first, path: "specs/z-last.md" }
  };
  const aTieFirstInReport = {
    ...aEarlierOpen, id: "conflict-5555555555555555", score: 0.1,
    first: { ...aEarlierOpen.first, path: "specs/a-first.md" }
  };
  const aTied = JSON.parse( fsNextJson({
    version: 1, conflicts: [ aTieLaterInReport, aTieFirstInReport ]
  }, "open" ));
  assert.strictEqual( aTied.candidate.id, aTieFirstInReport.id );
});
