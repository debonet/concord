"use strict";

const fCreateRust = require( "../scripts/languages/rust.js" );

// @spec specs/concord-process.md
// @proves s-ytxfg0
/* {#ut-clb413} */ test( "Rust reader normalizes source while preserving comment and literal classes", () => {
  const aRust = fCreateRust({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass })
  });
  const sText = 'fn run() { let s = "literal"; // note\n}';
  const aNormal = aRust.fsNormal( "src/lib.rs", sText );

  expect( aNormal.sText ).toBe( sText );
  expect( aNormal.vsClass[ sText.indexOf( "literal" )]).toBe( "l" );
  expect( aNormal.vsClass[ sText.indexOf( "note" )]).toBe( "m" );
});
