"use strict";

// @proves s-qr72mj
// @proves s-6gfnun
const { afsQueryForFlag, fsSid } = require( "./spec-map-report-api.js" );

// @proves s-6gfnun
/* {#ut-ullync} */ test( "--sid query dispatch formats a specification marker", () => {
  const aStmt = {
    sPath: "specs/query.md", nLine: 8, sId: "s-query1",
    sText: "The query reports linked evidence.", sType: "s"
  };
  const aModel = {
    vaLink: [], vaGuard: [], aLines: { vaCodeRef: [] }
  };

  expect( afsQueryForFlag[ "--sid" ]( aModel, aStmt )).toBe([
    "specs/query.md:8  s-query1  The query reports linked evidence.",
    "no link names s-query1",
    ""
  ].join( "\n" ));
});

// @proves s-6gfnun
// @proves s-qr72mj
// @proves s-b9q7x3
/* {#ut-6sv2nn} */ test( "--sid formats statement links, test implementation links, and guards", () => {
  const aStmt = {
    sPath: "specs/spec-map.md",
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
    "specs/spec-map.md:351  s-sid001  probe not-yet-implemented "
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
