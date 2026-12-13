// @spec specs/spec-map.md
"use strict";

const { faCallProved } = require( "../scripts/spec-map-index.js" );

// @proves s-zvzlp8
// @proves s-xsusri
// @proves s-uajdrr
// @proves s-43pn5l
// @proves s-vxxg6o
/* {#ut-5erq3y} */ test( "a test call receives the union of overlapping proof groups only", () => {
  const aStmtOne = { sId: "s-one" };
  const aStmtTwo = { sId: "s-two" };
  const aStmtGuard = { sId: "s-guard-only" };
  const aCall = { sKind: "test", nStart: 20, nEnd: 40, sLabel: "the test" };
  const aDescribe = {
    sKind: "describe", nStart: 10, nEnd: 50, sName: "outer suite",
    vaStmt: [ aStmtGuard ]
  };
  const vaLink = [
    { aStmt: aStmtOne, aStmtNamed: aStmtOne,
      nRegionStart: 10, nRegionEnd: 31 },
    { aStmt: aStmtTwo, aStmtNamed: aStmtTwo,
      nRegionStart: 30, nRegionEnd: 50 },
    { aStmt: aStmtOne, aStmtNamed: aStmtOne,
      nRegionStart: 15, nRegionEnd: 35 },
    { aStmt: aStmtGuard, aStmtNamed: null,
      nRegionStart: 20, nRegionEnd: 40 },
    { aStmt: { sId: "s-before" }, aStmtNamed: { sId: "s-before" },
      nRegionStart: 5, nRegionEnd: 20 },
    { aStmt: { sId: "s-after" }, aStmtNamed: { sId: "s-after" },
      nRegionStart: 40, nRegionEnd: 45 }
  ];

  const aResult = faCallProved( aCall, [ aDescribe, aCall ], vaLink );

  expect( aResult.vaStmt ).toEqual([ aStmtOne, aStmtTwo ]);
  expect( aResult.vaStmtLinked ).toEqual([ aStmtOne, aStmtTwo ]);
  expect( aResult.vsNameEnclosing ).toEqual([ "outer suite" ]);
  expect( aResult.vaStmt ).not.toContain( aStmtGuard );
  expect( aCall ).not.toHaveProperty( "vaStmt" );
});
