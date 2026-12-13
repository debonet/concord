"use strict";

const { fsReasonForImplementsInTest } = require( "../scripts/spec-map-index.js" );

const aStatement = { sType: "s", sHash: "1234567" };
const aImplementation = {
  bWell: true,
  sHash: "1234567",
  nRegionStart: 10,
  nRegionEnd: 30
};
const aFound = ( aLine = aStatement, cPlace = 1 ) => ({
  aLine, cPlace, sIdRetyped: null
});
const aTestCall = ( aLine = aStatement, aMore = {} ) => ({
  sKind: "test",
  nStart: 15,
  nEnd: 25,
  vaStmt: [ aLine ],
  ...aMore
});

// @proves s-nlzsly
// @proves s-w4wun2
// @proves s-ljxzt6
// @proves s-dssqhc
/* {#ut-yk1uqv} */ test( "test implementation links require a valid, proving test in scope", () => {
  expect( fsReasonForImplementsInTest(
    { ...aImplementation, bWell: false }, aFound(), []
  )).toBe( "malformed" );
  expect( fsReasonForImplementsInTest(
    aImplementation, aFound( null, 0 ), []
  )).toBe( "no such statement" );
  expect( fsReasonForImplementsInTest(
    aImplementation, aFound( null, 2 ), []
  )).toBe( "duplicate id" );
  expect( fsReasonForImplementsInTest(
    aImplementation, aFound({ sType: "p", sHash: "1234567" }), []
  )).toBe( "names a line of type pointer (p)" );
  expect( fsReasonForImplementsInTest(
    aImplementation, aFound({ sType: "s", sHash: "7654321" }), []
  )).toBe( "stale hash" );

  expect( fsReasonForImplementsInTest(
    aImplementation, aFound(), [ aTestCall() ]
  )).toBeNull();
  expect( fsReasonForImplementsInTest(
    aImplementation, aFound(), [ aTestCall(aStatement, { nEnd: 10 }) ]
  )).toBe( "no test it covers proves the statement" );
  expect( fsReasonForImplementsInTest(
    aImplementation, aFound(), [ aTestCall(aStatement, { sKind: "describe" }) ]
  )).toBe( "no test it covers proves the statement" );
});
