"use strict";

const fCreateRust = require( "../scripts/languages/rust.js" );

// @proves s-5sx69i
/* {#ut-hvo0mc} */ test( "Rust named-function regions preserve source order, nesting, and physical lines", () => {
  const sText = [
    "// fn hidden() {}",
    "fn outer<T>(a: (u8, u8)) {",
    "  let _value = { 1 };",
    "  fn inner() {}",
    "}",
    "fn declaration();",
    "impl Thing {",
    "  fn method() {}",
    "}",
    "fn broken() {"
  ].join( "\n" );
  const vaRegion = fCreateRust.fvaNamedFunctionForPath( sText, "src/lib.rs" );

  expect( vaRegion.map(({ sName, nStartLine, nEndLine }) => (
    { sName, nStartLine, nEndLine }
  ))).toEqual([
    { sName: "outer", nStartLine: 2, nEndLine: 5 },
    { sName: "inner", nStartLine: 4, nEndLine: 4 },
    { sName: "method", nStartLine: 8, nEndLine: 8 }
  ]);
  expect( sText.slice( vaRegion[ 0 ].nStart, vaRegion[ 0 ].nEnd ))
    .toContain( "fn inner() {}" );
  expect( vaRegion.every(({ nStart, nEnd }) => nStart < nEnd )).toBe( true );
});
