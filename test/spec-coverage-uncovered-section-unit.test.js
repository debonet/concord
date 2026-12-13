"use strict";

const { fsReport } = require( "../scripts/spec-coverage-map.js" );

// @proves s-4ne8xs
// @proves s-vwvdtj
// @proves s-pbndjp
// @proves s-3dd31f
/* {#ut-9jcozp} */ test( "the uncovered section lists unexecuted regions by classification only", () => {
  const aUnclassified = {
    sPath: "src/unclassified.js", nFirst: 1, nLast: 1, sHash: "aaaaaaa",
    bStale: false, vnUnit: [], vsIdStmt: [], vsTest: [], vsOwner: []
  };
  const aMissing = {
    sPath: "src/missing.js", nFirst: 2, nLast: 2, sHash: "bbbbbbb",
    bStale: false, vnUnit: [], vsIdStmt: [], vsTest: [], vsOwner: []
  };
  const aUnspecified = {
    sPath: "src/unspecified.js", nFirst: 3, nLast: 3, sHash: "ccccccc",
    bStale: false, vnUnit: [], vsIdStmt: [], vsTest: [], vsOwner: []
  };
  const aExecutedProving = {
    sPath: "src/executed-proving.js", nFirst: 4, nLast: 4, sHash: "ddddddd",
    bStale: false, vnUnit: [ 0 ], vsIdStmt: [ "s-one" ],
    vsTest: [ "test/proving.test.js:1  proves" ], vsOwner: [ "specs/one.md" ]
  };
  const aExecutedUnspecified = {
    sPath: "src/executed-unspecified.js", nFirst: 5, nLast: 5, sHash: "eeeeeee",
    bStale: false, vnUnit: [ 0 ], vsIdStmt: [],
    vsTest: [ "test/unspecified.test.js:1  runs" ], vsOwner: [ "specs/one.md" ]
  };
  const aMap = {
    aMeasurement: {
      sGranularity: "test", sRevision: "abc1234", bDirty: false,
      sTime: "time", aSuite: {}, vaUnmeasured: []
    },
    vaRegion: [
      aUnclassified, aMissing, aUnspecified, aExecutedProving,
      aExecutedUnspecified
    ],
    vaUnit: [{ sLabel: "test/proving.test.js:1  proves" }]
  };
  const aReview = {
    sPath: "spec-coverage-review.md", bAbsent: false,
    aentryForRegion: new Map([
      [ aMissing, { sVerdict: "missing-test", sReason: "a test is owed" }],
      [ aUnspecified, {
        sVerdict: "unspecified", sReason: "no spec states this behavior"
      }],
      [ aExecutedProving, { sVerdict: "unspecified", sReason: "resolved" }],
      [ aExecutedUnspecified, {
        sVerdict: "missing-test", sReason: "now covered"
      }]
    ]),
    vaMalformed: [], vaStale: [], vaDischarged: []
  };

  const sReport = fsReport( aMap, aReview );
  const sUncovered = sReport.slice(
    sReport.indexOf( "(a) Uncovered" ),
    sReport.indexOf( "(b) Covered but unspecified" )
  );

  expect( sUncovered ).toContain( "(a) Uncovered (3):" );
  expect( sUncovered ).toContain( "  unclassified (1):" );
  expect( sUncovered ).toContain( "    src/unclassified.js:1-1  aaaaaaa" );
  expect( sUncovered ).toContain( "  missing-test — a test is owed (1):" );
  expect( sUncovered ).toContain(
    "    src/missing.js:2-2  bbbbbbb — a test is owed"
  );
  expect( sUncovered ).toContain(
    "  unspecified — findings for the architect: no spec states what this code does (1):"
  );
  expect( sUncovered ).toContain(
    "    src/unspecified.js:3-3  ccccccc — no spec states this behavior"
  );
  expect( sUncovered ).not.toContain( "executed-proving.js" );
  expect( sUncovered ).not.toContain( "executed-unspecified.js" );
});
