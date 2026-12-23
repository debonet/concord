"use strict";

const { afsQueryForFlag, fsCandidates } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-wrdbhk
/* {#it-fllg0p} */ test( "the candidates query dispatches to the ranked candidates handler", () => {
  const aDispatch = afsQueryForFlag[ "--candidates" ];
  const aStmt = {
    sId: "s-cand01", sPath: "specs/a.md",
    sTextIncluded: "The `fooGuard` rule returns `barBaz`."
  };
  const aModel = { vaCallTest: [{
    sPath: "test/one.test.js", nLine: 1,
    sName: "fooGuard and barBaz",
    vsNameEnclosing: [ "fooGuard and barBaz" ], sBody: "",
    asOwner: new Set([ "specs/a.md" ]),
    vaStmtLinked: []
  }] };

  expect( aDispatch ).toBe( fsCandidates );
  expect( aDispatch( aModel, aStmt )).toBe(
    "test/one.test.js:2  fooGuard and barBaz  score 2  terms: fooGuard,barBaz\n"
  );
});
