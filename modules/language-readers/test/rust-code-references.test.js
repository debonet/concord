"use strict";

const path = require( "path" );
const fRust = require( "../scripts/languages/rust.js" );

// @proves s-wut129
// @proves s-zrjuk3
// @proves s-pyfix3
/* {#ut-5hxd9a} */ test( "Rust code references ignore doc and block directives and recognize the inner-attribute header", () => {
  const f = {
    fvnLineStart: ( vsLine ) => vsLine.map(( _sLine, nLine ) => (
      vsLine.slice( 0, nLine )
        .reduce(( n, sLine ) => n + sLine.length + 1, 0 )
    )),
    fnLineAt: ( vnLineStart, nOffset ) => vnLineStart.findIndex(( _n, n ) => (
      nOffset < ( vnLineStart[ n + 1 ] ?? Infinity )
    )),
    fsPosix: ( sPath ) => path.posix.normalize( sPath ),
    fvaMisplacedForFile: ( _aFile, nLineCode ) => [{ nLineCode }]
  };
  const sText = [
    "/// @implements s-aaaaaa@abcdef0",
    "#![allow(dead_code)]",
    "// @implements s-bbbbbb@abcdef0",
    "// @implements s-cccccc",
    "fn main() {}",
    "/* @checks i-cccccc@abcdef0 */",
    ""
  ].join( "\n" );

  expect( fRust.fvaCodeReferenceForRust({
    sPath: "src/../src/main.rs", sText
  }, f )).toEqual([
    {
      sPath: "src/main.rs", nLine: 3, sKind: "implements",
      sTarget: "s-bbbbbb", sStamp: "abcdef0", bWell: true,
      sText: "// @implements s-bbbbbb@abcdef0"
    },
    {
      sPath: "src/main.rs", nLine: 4, sKind: "implements",
      sTarget: "s-cccccc", sStamp: "", bWell: true,
      sText: "// @implements s-cccccc"
    },
    { nLineCode: 1 }
  ]);
});
