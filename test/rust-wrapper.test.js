"use strict";

const fCreateRust = require( "../scripts/languages/rust.js" );

// @proves s-k6leed
// @proves s-8tx2ob
/* {#ut-8ul0zz} */ test( "Rust reader unit exposes no wrapper and recognizes directive gaps", () => {
  const aReader = fCreateRust({});

  expect( aReader.freCallWrapper()).toBeNull();
  expect( [ "#[test]", "/// test docs", "//! module docs" ]
    .every(( sLine ) => aReader.fbDirectiveGapLine( sLine ))).toBe( true );
  expect( [ "// ordinary comment", "", "code" ]
    .some(( sLine ) => aReader.fbDirectiveGapLine( sLine ))).toBe( false );
});
