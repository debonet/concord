"use strict";

const { ftLiteralAt } = require( "../scripts/spec-map-index.js" );

// @proves s-cwbb50
/* {#ut-qzizvl} */ test( "reads complete quoted literals and rejects unterminated or nonliteral input", () => {
  expect( ftLiteralAt( "\"name\"", 0 )).toEqual([ "name", 6 ]);
  expect( ftLiteralAt( "'name'", 0 )).toEqual([ "name", 6 ]);
  expect( ftLiteralAt( "`name`", 0 )).toEqual([ "name", 6 ]);
  expect( ftLiteralAt( "\"a\\\"b\"", 0 )).toEqual([ "a\"b", 6 ]);
  expect( ftLiteralAt( "\"unterminated", 0 )).toBeNull();
  expect( ftLiteralAt( "name", 0 )).toBeNull();
});
