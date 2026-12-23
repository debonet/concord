"use strict";

const { faCandidateOperations } = require(
  "../scripts/query-report-candidates.js"
);

// @proves s-wrdbhk
/* {#ut-z2o182} */ test( "candidate terms match case-sensitively in the test name or body", () => {
  const aCandidates = faCandidateOperations({
    aIndex: { fvsTermForText: () => [ "fooBar", "bazqux", "FooBar" ] },
    fsLineForCall: ( aCall ) => aCall.sPath + ":" + aCall.nLine
  });
  const aModel = {
    vaCallTest: [{
      sPath: "test/example.test.js",
      nLine: 1,
      asOwner: new Set([ "specs/current.md" ]),
      vaStmtLinked: [],
      vsNameEnclosing: [ "outer fooBar" ],
      sBody: "return bazqux;"
    }]
  };

  expect( aCandidates.fsCandidates( aModel, {
    sId: "s-current", sPath: "specs/current.md", sTextIncluded: "unused"
  })).toBe( "test/example.test.js:1  score 2  terms: fooBar,bazqux\n" );
});
