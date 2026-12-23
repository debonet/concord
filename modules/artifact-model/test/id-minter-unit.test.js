"use strict";

const crypto = require( "crypto" );
const { IdMinter, fasBodyTaken } = require(
  "../scripts/artifact-id-minting.js"
);

// @spec modules/artifact-model/specs/artifact-remapping.md
// @proves s-m69cme
// @proves s-6c183b
// @proves s-2deigh
// @proves s-176x96
// @proves s-2a7d9c
/* {#ut-5usseh} */ test( "mints a fresh six-character id and retries a body already in use", () => {
  const anValue = [ 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1 ];
  let nValue = 0;
  const fRandomInt = jest.spyOn( crypto, "randomInt" )
    .mockImplementation(() => anValue[ nValue++ ]);
  try{
    const asBodyTaken = new Set([ "aaaaaa" ]);
    const minter = new IdMinter( asBodyTaken );
    const sId = minter.fsId( "s" );

    expect( sId ).toBe( "s-bbbbbb" );
    expect( sId ).toMatch( /^s-[a-z0-9]{6}$/ );
    expect( asBodyTaken ).toEqual( new Set([ "aaaaaa", "bbbbbb" ]));
    expect( nValue ).toBe( 12 );
    expect( fRandomInt.mock.calls.every(([ nUpper ]) => nUpper === 36 ))
      .toBe( true );
  }
  finally{
    fRandomInt.mockRestore();
  }
});

// @proves s-176x96
// @proves s-52a7c1
/* {#ut-skjg8m} */ test( "collects every existing six-character marker body from specs and the model", () => {
  expect( fasBodyTaken([
    { sText: "{#s-aaaaaa} {#m-bbbbbb} {#i-cccccc} short {#d-12345}" }
  ], {
    vaMarker: [{ sBody: "dddddd" }, { sBody: null }, { sBody: "aaaaaa" }]
  })).toEqual(new Set([ "aaaaaa", "bbbbbb", "cccccc", "dddddd" ]));
});
