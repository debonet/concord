"use strict";

const { faTestSourceParser } = require(
  "../scripts/test-source-parser.js"
);

// @spec specs/concord-process.md
// @proves s-p54hx2
// @proves s-emy98y
/* {#ut-iwdk68} */ test( "test-unit discovery dispatches through the language reader", () => {
  const sText = 'test.only( "typescript case", () => {} );';
  const vaTestCall = [{
    sKind: "test",
    sName: "typescript case",
    sBody: sText.slice( 0, -1 ),
    nStart: 0,
    nEnd: sText.length - 1,
    nLine: 0
  }];
  const aLanguage = { fvaTestUnit: () => vaTestCall };
  const { fvaCallForSource } = faTestSourceParser({
    faLanguageForPath: ( sPath ) => sPath.endsWith( ".ts" )
      ? aLanguage : null
  });
  const aSource = {
    sPath: "test/example.test.ts",
    sText,
    sMasked: sText,
    reCallWrapper: null,
    vnLineStart: [ 0 ]
  };

  expect( fvaCallForSource( aSource )).toBe( vaTestCall );
  expect( fvaCallForSource({
    ...aSource,
    sPath: "test/not-a-test.txt"
  })).toEqual( [] );
});
