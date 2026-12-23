// @spec specs/artifact-model.md
"use strict";

const { faCreateTestProofResolution } = require(
  "../scripts/test-proof-resolution.js"
);

// @proves s-zvzlp8
// @proves s-bnd018
// @proves s-uajdrr
// @proves s-43pn5l
// @proves s-vxxg6o
/* {#ut-5erq3y} */ test( "a test call receives the union of overlapping proof groups only", () => {
  const aStmtOne = { sId: "s-one", sType: "s", sHash: "" };
  const aStmtTwo = { sId: "s-two", sType: "s", sHash: "" };
  const aStmtGuard = { sId: "s-guard-only", sType: "s", sHash: "" };
  const aCall = {
    sKind: "test", nStart: 20, nEnd: 40, nLine: 0, sLabel: "the test"
  };
  const aDescribe = {
    sKind: "describe", nStart: 10, nEnd: 50, sName: "outer suite",
    vaStmt: [ aStmtGuard ]
  };
  const vaLink = [
    { sId: "s-one", sHash: "", bWell: true,
      aStmt: aStmtOne, aStmtNamed: aStmtOne,
      nRegionStart: 10, nRegionEnd: 31 },
    { sId: "s-two", sHash: "", bWell: true,
      aStmt: aStmtTwo, aStmtNamed: aStmtTwo,
      nRegionStart: 30, nRegionEnd: 50 },
    { sId: "s-one", sHash: "", bWell: true,
      aStmt: aStmtOne, aStmtNamed: aStmtOne,
      nRegionStart: 15, nRegionEnd: 35 },
    { sId: "s-before", sHash: "", bWell: true,
      aStmt: { sId: "s-before" }, aStmtNamed: { sId: "s-before" },
      nRegionStart: 5, nRegionEnd: 20 },
    { sId: "s-after", sHash: "", bWell: true,
      aStmt: { sId: "s-after" }, aStmtNamed: { sId: "s-after" },
      nRegionStart: 40, nRegionEnd: 45 }
  ];

  const { faTestLinked } = faCreateTestProofResolution({
    faParseTest: () => null
  });
  const aResult = faTestLinked({
    sPath: "test/example.test.js",
    sText: " ".repeat( 80 ),
    vaTestIdentity: [],
    vaCall: [ aDescribe, aCall ],
    vaLink,
    vaGuard: [],
    vaImplements: []
  }, {
    avaMarkerForId: new Map([
      [ "s-one", [ aStmtOne ] ],
      [ "s-two", [ aStmtTwo ] ],
      [ "s-guard-only", [ aStmtGuard ] ],
      [ "s-before", [{ sId: "s-before", sType: "s", sHash: "" }] ],
      [ "s-after", [{ sId: "s-after", sType: "s", sHash: "" }] ]
    ])
  }).vaCall.find(( aEntry ) => aEntry.sKind === "test");

  expect( aResult.vaStmt ).toEqual([ aStmtOne, aStmtTwo ]);
  expect( aResult.vaStmtLinked ).toEqual([ aStmtOne, aStmtTwo ]);
  expect( aResult.vsNameEnclosing ).toEqual([ "outer suite" ]);
  expect( aResult.vaStmt ).not.toContain( aStmtGuard );
  expect( aCall ).not.toHaveProperty( "vaStmt" );
});
