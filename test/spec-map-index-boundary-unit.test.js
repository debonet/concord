"use strict";

const aIndex = require( "../scripts/spec-map-index.js" );

// @proves s-k4md8p
/* {#ut-n8yvnp} */ test( "relationship index exports no diagnostic renderers", () => {
  expect( aIndex.fvsSectionLines ).toBeUndefined();
  expect( aIndex.fsReport ).toBeUndefined();
});
