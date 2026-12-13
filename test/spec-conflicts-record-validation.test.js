"use strict";

const assert = require( "assert" );
const { fbValidRecord } = require( "../scripts/find-conflicts-review-store.js" );

const aRecord = {
  id: "conflict-0123456789abcdef",
  status: "new",
  score: 0.5,
  first: {
    statement_id: "s-abcdef",
    path: "specs/first.md",
    line: 1,
    text: "First claim."
  },
  second: {
    statement_id: "s-ghijkl",
    path: "specs/second.md",
    line: 2,
    text: "Second claim."
  },
  shared_terms: [],
  possible_issue: "Review the claims."
};

// @proves s-namloz
/* {#ut-awhk8s} */ test( "accepts an omitted review timestamp and requires canonical UTC when present", () => {
  expect( fbValidRecord( aRecord )).toBe( true );
  expect( fbValidRecord({ ...aRecord,
    last_reviewed_at: "2026-12-09T14:05:06.007Z"
  })).toBe( true );

  for( const xTimestamp of [
    null,
    "",
    "2026-12-09",
    "2026-12-09T14:05:06Z",
    "2026-12-09T14:05:06.007+00:00",
    "2026-02-30T14:05:06.007Z",
    "2026-12-09T25:05:06.007Z"
  ]){
    assert.strictEqual(
      fbValidRecord({ ...aRecord, last_reviewed_at: xTimestamp }), false,
      String( xTimestamp )
    );
  }
});
