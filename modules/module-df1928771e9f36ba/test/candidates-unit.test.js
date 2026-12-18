"use strict";

const { fsCandidates } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-wrdbhk
// @proves s-nc5n19
// @proves s-ihqgan
/* {#ut-9871ll} */ test( "ranks only unlinked tests owned by the spec and retains guard-only tests", () => {
  const aStmt = {
    sId: "s-cand01",
    sPath: "specs/a.md",
    sTextIncluded: "The `fooGuard` rule returns `barBaz`."
  };
  const fCall = ( sPath, nLine, sName, vsNameEnclosing, sBody, aMore = {} ) => ({
    sPath, nLine, sName, vsNameEnclosing, sBody,
    asOwner: new Set([ "specs/a.md" ]),
    vaStmtLinked: [],
    ...aMore
  });
  const aBoth = fCall(
    "test/one.test.js", 1, "both terms", [ "barBaz" ], "fooGuard",
    { vaStmtGuard: [{ sId: "s-cand01" }] }
  );
  const aOne = fCall( "test/two.test.js", 4, "one term", [], "fooGuard" );
  const aAlreadyLinked = fCall(
    "test/linked.test.js", 7, "already linked", [], "fooGuard",
    { vaStmtLinked: [{ sId: "s-cand01" }] }
  );
  const aWrongOwner = {
    ...fCall( "test/outside.test.js", 0, "outside owner", [], "fooGuard" ),
    asOwner: new Set([ "specs/other.md" ])
  };
  const aNoTerms = fCall( "test/no-match.test.js", 0, "no match", [], "nothing" );

  expect( fsCandidates({
    vaCallTest: [ aOne, aAlreadyLinked, aWrongOwner, aNoTerms, aBoth ]
  }, aStmt )).toBe(
    "test/one.test.js:2  both terms  score 2  terms: fooGuard,barBaz\n"
      + "test/two.test.js:5  one term  score 1  terms: fooGuard\n"
  );
});
