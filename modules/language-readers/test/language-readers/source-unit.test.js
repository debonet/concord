"use strict";

// @proves s-n4r9dw
/* {#ut-gyuigs} */ test( "a Rust block scan stops at its close or at end of source", () => {
  const { fnRustBlockEnd } = require( "../../scripts/languages/index.js" );
  expect( fnRustBlockEnd( "fn a() { { } }", 7 )).toBe( 14 );
  expect( fnRustBlockEnd( "fn a() { { }", 7 )).toBe( 12 );
});
