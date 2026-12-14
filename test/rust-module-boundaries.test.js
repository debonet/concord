"use strict";

const fRust = require( "../scripts/languages/rust.js" );

// @proves s-n4r9dw
/* {#ut-b5fv0a} */ test( "Rust inline-module boundaries skip nested blocks and macro trees", () => {
  const sSource = "mod outer { let nested = { 1 }; } trailing";
  const nOpen = sSource.indexOf( "{" );
  const nEnd = fRust.fnRustBlockEnd( sSource, nOpen );
  expect( sSource.slice( 0, nEnd )).toBe( "mod outer { let nested = { 1 }; }" );

  const sWithMacro = "mod real {} macro_rules! make { () => { mod hidden {} } }"
    + " make! { mod invoked {} }";
  const sMasked = fRust.fsMaskRustMacroTrees( sWithMacro );
  expect( sMasked ).toHaveLength( sWithMacro.length );
  expect( sMasked ).toContain( "mod real {}" );
  expect( sMasked ).not.toContain( "mod hidden" );
  expect( sMasked ).not.toContain( "mod invoked" );
});

// @proves s-n4r9dw
// @proves s-3cyz1y
// @proves s-qi99eu
// @proves s-rkbz86
/* {#ut-44g54d} */ test( "Rust call reader returns inline modules but ignores declarations", () => {
  const sText = [
    "mod outer {",
    "  fn helper() { let nested = 1; }",
    "  mod inner { fn inner_item() {} }",
    "}",
    "mod external;",
    "#[test]",
    "fn basic_case() {}",
    "#[tokio::test]",
    "async fn async_case() {}",
    ""
  ].join( "\n" );
  const sMasked = fRust.ftMaskRust( sText )[ 0 ];
  const vnLineStart = sText.split( "\n" ).map(( _sLine, nLine, vsLine ) => (
    vsLine.slice( 0, nLine ).reduce(( n, sLine ) => n + sLine.length + 1, 0 )
  ));
  const fnLineAt = ( vnStart, nOffset ) => vnStart.findIndex(( _nStart, n ) => (
    nOffset < ( vnStart[ n + 1 ] ?? Infinity )
  ));

  const vaCall = fRust.fvaCallForRust({ sText, sMasked, vnLineStart }, fnLineAt );

  expect( vaCall.map(({ sKind, sName }) => [ sKind, sName ])).toEqual([
    [ "describe", "outer" ],
    [ "describe", "inner" ],
    [ "test", "basic_case" ],
    [ "test", "async_case" ]
  ]);
  expect( vaCall[ 0 ].sBody ).toBe( sText.slice( 0, sText.indexOf( "\nmod external;" )));
  expect( vaCall[ 1 ].sBody ).toBe( "mod inner { fn inner_item() {} }");
});
