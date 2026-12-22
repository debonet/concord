"use strict";

const fCreateRust = require( "../scripts/languages/rust.js" );
const { fsCodeNormal } = require(
  "../../module-df1928771e9f36ba/project-index/scripts/code-text-normalization.js"
);

// @spec specs/concord-process.md
// @proves s-ytxfg0
// @proves s-1a9ecj
/* {#ut-clb413} */ test( "Rust reader normalizes source while preserving comment and literal classes", () => {
  const aRust = fCreateRust({ fsCodeNormal });
  const sText = 'fn run() { let s = "literal"; // note\n}';
  const aNormal = aRust.fsNormal( "src/lib.rs", sText );

  expect( aNormal ).toBe( 'fn run(){let s="literal";}' );
  const vsClass = aRust.fvsClass( "src/lib.rs", sText );
  expect( vsClass[ sText.indexOf( "literal" )]).toBe( "l" );
  expect( vsClass[ sText.indexOf( "note" )]).toBe( "m" );
});
