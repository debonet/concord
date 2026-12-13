"use strict";

const { Interner } = require( "../scripts/spec-coverage-map-query.js" );

// @proves s-2ievqg
/* {#ut-thjc53} */ test( "Interner reuses an index for equal values", () => {
  const aInterner = new Interner();

  expect( aInterner.fn( "first" )).toBe( 0 );
  expect( aInterner.fn( "second" )).toBe( 1 );
  expect( aInterner.fn( "first" )).toBe( 0 );
  expect( aInterner.vx ).toEqual([ "first", "second" ]);
});
