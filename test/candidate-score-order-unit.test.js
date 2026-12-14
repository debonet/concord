"use strict";

const { faCandidateOperations } = require(
  "../scripts/query-report-candidates.js"
);

// @proves s-wrdbhk
/* {#ut-hu9ysq} */ test( "candidate scores sort descending, then by path and line", () => {
  const aCandidates = faCandidateOperations({
    aIndex: { fvsTermForText: () => [ "alpha", "beta" ] },
    fsLineForCall: ( aCall ) => aCall.sPath + ":" + aCall.nLine
  });
  const aCall = ( sPath, nLine, vsTerms, vaStmtLinked = [] ) => ({
    sPath, nLine, sBody: vsTerms.join( " " ), vsNameEnclosing: [],
    asOwner: new Set([ "specs/current.md" ]), vaStmtLinked
  });
  const aModel = {
    vaCallTest: [
      aCall( "test/z.test.js", 3, [ "alpha", "beta" ] ),
      aCall( "test/a.test.js", 8, [ "alpha", "beta" ] ),
      aCall( "test/a.test.js", 2, [ "alpha", "beta" ] ),
      aCall( "test/a.test.js", 1, [ "alpha" ])
    ]
  };

  expect( aCandidates.fsCandidates( aModel, {
    sId: "s-current", sPath: "specs/current.md", sTextIncluded: "unused"
  })).toBe([
    "test/a.test.js:2  score 2  terms: alpha,beta\n",
    "test/a.test.js:8  score 2  terms: alpha,beta\n",
    "test/z.test.js:3  score 2  terms: alpha,beta\n",
    "test/a.test.js:1  score 1  terms: alpha\n"
  ].join( "" ));
});
