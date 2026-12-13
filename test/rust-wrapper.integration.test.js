"use strict";

const fCreateRust = require( "../scripts/languages/rust.js" );

// @proves s-k6leed
// @proves s-8tx2ob
/* {#it-jmjp0o} */ test( "Rust reader rejects wrappers and recognizes owner-line gaps", () => {
  const aReader = fCreateRust({});

  expect( aReader.freCallWrapper()).toBeNull();
  expect( aReader.fbDirectiveGapLine( "#[test]" )).toBe( true );
  expect( aReader.fbDirectiveGapLine( "/// test docs" )).toBe( true );
  expect( aReader.fbDirectiveGapLine( "//! module docs" )).toBe( true );
  expect( aReader.fbDirectiveGapLine( "// ordinary comment" )).toBe( false );
  expect( aReader.fbDirectiveGapLine( "" )).toBe( false );
});
