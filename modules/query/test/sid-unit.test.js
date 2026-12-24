"use strict";

// @proves s-qr72mj
// @proves s-6gfnun
const { fsSid, fsLineSidImplements } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-6gfnun
// @proves s-qr72mj
// @proves s-b9q7x3
/* {#ut-6sv2nn} */ test( "--sid formats statement links, test implementation links, and guards", () => {
  const aStmt = {
    sPath: "specs/artifact-model.md",
    nLine: 351,
    sId: "s-sid001",
    sText: "The query reports linked evidence.",
    bProbe: true,
    bNotImplemented: true
  };
  const aModel = {
    vaLink: [
      {
        sId: "s-sid001",
        sPath: "test/a.test.js",
        nLine: 4,
        nSourceStartLine: 5,
        nSourceEndLine: 9,
        sHash: "abc1234",
        sReason: null,
        bStale: false
      },
      {
        sId: "s-sid001",
        sPath: "test/b.test.js",
        nLine: 8,
        nSourceStartLine: 9,
        nSourceEndLine: 10,
        sHash: "deadbee",
        sReason: "stale hash",
        bStale: true
      }
    ],
    vaGuard: [
      {
        sId: "s-sid001",
        sPath: "test/guard.test.js",
        nLine: 12,
        nSourceStartLine: 13,
        nSourceEndLine: 15,
        sHash: "fedcba9",
        sReason: null,
        bStale: false
      }
    ],
    aLines: {
      vaCodeRef: [
        {
          sKind: "implements",
          sTarget: "s-sid001",
          sPath: "src/a.js",
          nLine: 10,
          nSourceStartLine: 11,
          nSourceEndLine: 13,
          sStamp: "7654321",
          sReason: null,
          bTest: false
        }
      ]
    }
  };

  expect( fsSid( aModel, aStmt )).toBe([
    "specs/artifact-model.md:351  s-sid001  probe not-yet-implemented "
      + "The query reports linked evidence.",
    "test/a.test.js:4  lines 5-8  s-sid001  current",
    "test/b.test.js:8  lines 9-9  s-sid001  stale hash",
    "test/guard.test.js:12  lines 13-14  s-sid001  current  guard",
    "src/a.js:10  lines 11-12  s-sid001  current",
    ""
  ].join( "\n" ));
  expect( fsSid({ vaLink: [], vaGuard: [], aLines: { vaCodeRef: [] } }, aStmt ))
    .toContain( "no link names s-sid001" );
});

// @proves s-e6bz23
// @proves s-b9q7x3
/* {#ut-cl8vd9} */ test( "formats implementation references with a bare statement id, place, region, state, and test kind", () => {
  expect( fsLineSidImplements({
    sPath: "src/alpha.js", nLine: 4,
    nSourceStartLine: 8, nSourceEndLine: 12,
    sTarget: "s-alpha1", sStamp: "1234abc", sReason: null, bTest: true
  })).toBe( "src/alpha.js:4  lines 8-11  s-alpha1  current  test" );

  expect( fsLineSidImplements({
    sPath: "src/beta.js", nLine: 9, sTarget: "s-beta01", sStamp: "9876def",
    sReason: "stale hash", bTest: false
  })).toBe( "src/beta.js:9  s-beta01  stale hash" );
});