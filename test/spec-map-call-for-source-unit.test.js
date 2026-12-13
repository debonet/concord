"use strict";

const { fvaCallForSource } = require( "../scripts/spec-map-index.js" );

// @spec specs/concord-process.md
// @proves s-p54hx2
// @proves s-emy98y
/* {#ut-iwdk68} */ test( "test-unit discovery dispatches through the language reader", () => {
  const sText = 'test.only( "typescript case", () => {} );';
  const aSource = {
    sPath: "test/example.test.ts",
    sText,
    sMasked: sText,
    reCallWrapper: null,
    vnLineStart: [ 0 ]
  };

  expect( fvaCallForSource( aSource )).toEqual([{
    sKind: "test",
    sName: "typescript case",
    sBody: sText.slice( 0, -1 ),
    nStart: 0,
    nEnd: sText.length - 1,
    nLine: 0
  }]);
  expect( fvaCallForSource({
    ...aSource,
    sPath: "test/not-a-test.txt"
  })).toEqual( [] );
});
