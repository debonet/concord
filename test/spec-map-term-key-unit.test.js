"use strict";

const { fsKeyForTerm } = require( "../scripts/spec-map-index.js" );

// @spec specs/spec-map-line-types.md
// @proves s-atk0wi
/* {#ut-6ywvpu} */ test( "duplicate term keys drop one leading article and normalize case", () => {
  expect( fsKeyForTerm( "The Widget" )).toBe( "widget" );
  expect( fsKeyForTerm( "a GADGET" )).toBe( "gadget" );
  expect( fsKeyForTerm( "An Engine" )).toBe( "engine" );
  expect( fsKeyForTerm( "Theory" )).toBe( "theory" );
});
