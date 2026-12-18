"use strict";

const assert = require( "assert" );
const {
  fsNextJson, fnCompareLastReviewed
} = require( "../scripts/find-conflicts-workflow.js" );

// @proves s-w1y11l
/* {#ut-6xly88} */ test( "last reviewed ordering puts unreviewed open conflicts first", () => {
  const aUnreviewed = {
    score: 0.1,
    first: { path: "specs/a.md", line: 1, statement_id: "s-a" },
    second: { path: "specs/b.md", line: 2, statement_id: "s-b" }
  };
  const aOlder = {
    ...aUnreviewed, last_reviewed_at: "2026-12-01T00:00:00.000Z"
  };
  const aNewer = {
    ...aUnreviewed, last_reviewed_at: "2026-12-02T00:00:00.000Z"
  };

  assert.ok( fnCompareLastReviewed( aUnreviewed, aOlder ) < 0 );
  assert.ok( fnCompareLastReviewed( aOlder, aNewer ) < 0 );
  assert.ok( fnCompareLastReviewed( aNewer, aOlder ) > 0 );

  const aTieLater = {
    ...aOlder,
    score: 0.5,
    first: { ...aOlder.first, path: "specs/z-last.md" }
  };
  const aTieFirst = {
    ...aOlder,
    score: 0.5,
    first: { ...aOlder.first, path: "specs/a-first.md" }
  };
  assert.ok( fnCompareLastReviewed( aTieFirst, aTieLater ) < 0 );
});

// @proves s-w1y11l
// @proves s-nz8p2n
// @proves s-mwj2lx
// @proves s-xno68n
/* {#ut-r31sku} */ test( "nextopen emits the selected candidate and stops cleanly for an empty queue", () => {
  const aOpen = {
    id: "conflict-6666666666666666", status: "open", score: 0.5,
    first: { path: "specs/a.md", line: 1, statement_id: "s-a" },
    second: { path: "specs/b.md", line: 2, statement_id: "s-b" }
  };
  const aNewer = {
    ...aOpen, id: "conflict-7777777777777777",
    last_reviewed_at: "2026-12-02T00:00:00.000Z"
  };
  const aOlder = {
    ...aOpen, id: "conflict-8888888888888888",
    last_reviewed_at: "2026-12-01T00:00:00.000Z"
  };
  const aUnreviewed = {
    ...aOpen, id: "conflict-9999999999999999"
  };
  const aOldest = JSON.parse( fsNextJson({
    version: 1, conflicts: [ aNewer, aOlder, aUnreviewed ]
  }, "open" ));
  assert.strictEqual( aOldest.candidate.id, aUnreviewed.id );

  const aSecondOldest = JSON.parse( fsNextJson({
    version: 1, conflicts: [ aNewer, aOlder ]
  }, "open" ));
  assert.strictEqual( aSecondOldest.candidate.id, aOlder.id );

  const aResponse = JSON.parse( fsNextJson({
    version: 1, conflicts: [ aOpen ]
  }, "open" ));
  assert.strictEqual( aResponse.candidate.id, aOpen.id );
  assert.strictEqual( aResponse.next_command, "concord find-conflicts --nextopen" );
  assert.strictEqual( aResponse.review_dispatch.candidate_field, "candidate" );

  const aEmpty = JSON.parse( fsNextJson({ version: 1, conflicts: [] }, "open" ));
  assert.strictEqual( aEmpty.candidate, null );
  assert.strictEqual( aEmpty.next_command, null );
});
