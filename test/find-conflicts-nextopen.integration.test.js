"use strict";

const assert = require( "assert" );
const { fsNextJson } = require( "../scripts/find-conflicts-workflow.js" );

// @proves s-w1y11l
// @proves s-nz8p2n
// @proves s-xno68n
// @proves s-mwj2lx
/* {#it-rx9lks} */ test( "nextopen formats its oldest candidate without consuming it", () => {
  const aOlder = {
    id: "conflict-1111111111111111", status: "open",
    score: 0.2,
    first: { path: "specs/a.md", line: 3, statement_id: "s-aaaaaa" },
    second: { path: "specs/b.md", line: 7, statement_id: "s-bbbbbb" }
  };
  const aNewer = {
    ...aOlder,
    id: "conflict-2222222222222222",
    last_reviewed_at: "2026-12-08T10:00:00.000Z"
  };
  const aReview = {
    version: 1,
    conflicts: [
      aNewer,
      { ...aOlder, id: "conflict-3333333333333333", status: "new" },
      aOlder
    ]
  };
  const vsBefore = aReview.conflicts.map(( aItem ) => aItem.id );
  const aResponse = JSON.parse( fsNextJson( aReview, "open" ));

  assert.strictEqual( aResponse.candidate.id, aOlder.id );
  assert.strictEqual(
    aResponse.next_command, "concord find-conflicts --nextopen"
  );
  assert.match( aResponse.instructions, /must not run `--nextreview`/i );
  assert.match( aResponse.instructions, /response's `next_command`/i );
  assert.strictEqual( aResponse.review_dispatch.candidate_field, "candidate" );
  assert.deepStrictEqual(
    aReview.conflicts.map(( aItem ) => aItem.id ), vsBefore
  );

  const aTieLaterInReport = {
    ...aOlder,
    id: "conflict-4444444444444444",
    last_reviewed_at: "2026-12-07T10:00:00.000Z",
    first: { ...aOlder.first, path: "specs/z-last.md" }
  };
  const aTieFirstInReport = {
    ...aOlder,
    id: "conflict-5555555555555555",
    last_reviewed_at: "2026-12-07T10:00:00.000Z",
    first: { ...aOlder.first, path: "specs/a-first.md" }
  };
  const aTied = JSON.parse( fsNextJson({
    version: 1, conflicts: [ aTieLaterInReport, aTieFirstInReport ]
  }, "open" ));
  assert.strictEqual( aTied.candidate.id, aTieFirstInReport.id );

  const aEmpty = JSON.parse( fsNextJson(
    { version: 1, conflicts: [] }, "open"
  ));
  assert.strictEqual( aEmpty.candidate, null );
  assert.strictEqual( aEmpty.next_command, null );
});
