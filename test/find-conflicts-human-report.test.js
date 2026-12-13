"use strict";

const assert = require( "assert" );
const { fsReportHuman } = require( "../scripts/find-conflicts-report.js" );

const faRecord = ( sId, nScore, sFirst, sSecond ) => ({
  id: sId,
  status: "new",
  score: nScore,
  first: {
    claim_type: "s", statement_id: "s-aaaaaa", path: "specs/first.md",
    line: 12, text: sFirst
  },
  second: {
    claim_type: "m", statement_id: "m-bbbbbb", path: "intent/second.md",
    line: 4, text: sSecond
  },
  shared_terms: [ "cache", "timeout" ],
  shared_anchors: {
    implementation_files: [ "src/cache.js" ],
    test_units: [{ path: "test/cache.test.js", line: 38 }]
  },
  possible_issue: "Compare the timeout conditions and their scope."
});

// @proves s-k28ggu
// @proves s-jizeit
// @proves s-490dus
// @proves s-5holqh
// @proves s-oacf60
/* {#ut-95gt4p} */ test( "human conflict report formats candidate details, summary and limit", () => {
  const aHigh = faRecord(
    "conflict-1111111111111111", 0.8754,
    "The cache expires after five seconds.",
    "The cache remains available for ten seconds."
  );
  const aLow = faRecord(
    "conflict-2222222222222222", 0.25,
    "The cache expires after one minute.",
    "The cache remains available indefinitely."
  );
  const sReport = fsReportHuman([ aHigh, aLow ], 1, {
    claims_considered: 7, claims_anchored: 5,
    candidate_pairs: 2, reported: 1
  });

  assert.match( sReport, /The following is a list of potential conflicts/i );
  assert.match( sReport, /score ranks shared wording and does not establish a contradiction/i );
  assert.match( sReport, /Claims considered: 7; anchored: 5; candidates: 2; reported: 1\./ );
  assert.match( sReport, /Candidate 1: conflict-1111111111111111 \[new\] \(score 0\.875\)/ );
  assert.match( sReport, /Shared terms: cache, timeout/ );
  assert.match( sReport, /Shared implementation files: src\/cache\.js/ );
  assert.match( sReport, /Shared test units: test\/cache\.test\.js:38/ );
  assert.match( sReport, /Possible issue: Compare the timeout conditions and their scope\./ );
  assert.match( sReport, /specs\/first\.md:12 \[s-aaaaaa\] The cache expires after five seconds\./ );
  assert.match( sReport, /intent\/second\.md:4 \[m-bbbbbb\] The cache remains available for ten seconds\./ );
  assert.doesNotMatch( sReport, /conflict-2222222222222222/ );
  assert.doesNotMatch( sReport, /confirmed conflict/i );

  const sEmpty = fsReportHuman( [], 100 );
  assert.match( sEmpty, /Claims considered: 0; anchored: 0; candidates: 0; reported: 0\./ );
  assert.match( sEmpty, /No new or open conflict candidates found\./ );
  assert.doesNotMatch( sEmpty, /^Candidate /m );
});
