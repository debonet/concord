"use strict";

// @proves s-rdpnaf
// @proves s-2t4tbs
/* {#ut-rq3h7k} */ test( "Rust reader enables configured test-file discovery", () => {
  const aRustReader = require( "../scripts/languages/rust.js" )({});

  expect( aRustReader.fbHasTestFiles()).toBe( true );
});

// @proves s-jqqjjj
// @proves s-xp3ei7
/* {#ut-vropj4} */ test( "Rust reader registers Rust source files by extension", () => {
  const aRustReader = require( "../scripts/languages/rust.js" )({});

  expect( aRustReader.vsExtension ).toEqual([ ".rs" ]);
});

// @proves s-rdpnaf
// @proves s-2t4tbs
/* {#ut-jgdx42} */ test( "Rust reader configures .rs files as test files", () => {
  const aRustReader = require( "../scripts/languages/rust.js" )({});

  expect( aRustReader.vsTestSuffix ).toEqual([ "rs" ]);
});

// @proves s-846yjd
// @proves s-3cyz1y
// @proves s-cn3oqp
// @proves s-24nin4
// @proves s-ke7dcy
/* {#ut-podf9s} */ test( "Rust reader identifies test attributes and ignores unrelated attributes", () => {
  const sText = [
    "#[test]",
    "fn ordinary() {}",
    "#[tokio::test]",
    "async fn async_test() {}",
    "#[not_test]",
    "fn ignored() {}"
  ].join( "\n" );
  const vnLineStart = [ 0 ];
  for( let n = 0; n < sText.length; n++ ){
    if( sText[ n ] === "\n" ){ vnLineStart.push( n + 1 );}
  }
  const fLineAt = ( vnStarts, n ) => vnStarts.reduce(
    ( nLine, nStart, nIndex ) => n >= nStart ? nIndex : nLine, 0
  );
  const aRustReader = require( "../scripts/languages/rust.js" )({
    fnLineAt: fLineAt
  });

  const vaUnit = aRustReader.fvaTestUnit({ sText, sMasked: sText, vnLineStart });
  expect( vaUnit.map(({ sKind, sName }) => [ sKind, sName ])).toEqual([
    [ "test", "ordinary" ],
    [ "test", "async_test" ]
  ]);
  expect( vaUnit.map(({ nStart, nLine }) => [ nStart, nLine ])).toEqual([
    [ sText.indexOf( "fn ordinary" ), 1 ],
    [ sText.indexOf( "fn async_test" ), 3 ]
  ]);
  expect( aRustReader.fInsertTestIdentity(
    "fn stable() {}", { nStart: 0 }, "ut-abc123"
  )).toBe( "/* {#ut-abc123} */ fn stable() {}" );
});
