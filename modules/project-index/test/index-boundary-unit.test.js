"use strict";

const aIndex = require( "../scripts/relationship-index.js" );

// @proves s-k4md8p
// @proves s-v7n4cz
// @proves s-bnd064
/* {#ut-n8yvnp} */ test( "relationship index exports only the relationship model", () => {
  expect( Object.keys( aIndex )).toEqual([ "faModel" ]);
  expect( typeof aIndex.faModel ).toBe( "function" );
  expect( aIndex.fvsSectionLines ).toBeUndefined();
  expect( aIndex.fsReport ).toBeUndefined();
});
