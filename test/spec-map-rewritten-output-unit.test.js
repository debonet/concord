"use strict";

const { fsRewritten } = require( "./spec-map-migration-api.js" );

// @proves s-shy145
/* {#ut-ezjc4x} */ test( "formats the exact output line for a rewritten link", () => {
  expect( fsRewritten( "test/contract.test.js", 27, "s-old123", "s-new456" ))
    .toBe( "test/contract.test.js:27  s-old123 -> s-new456\n" );
});
