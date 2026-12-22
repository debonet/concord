"use strict";

const { fvaRegionScope } = require(
  "../scripts/implementation-region-index.js"
);

const fnIndentFor = ( aRef, vsLine ) => (
  fvaRegionScope([ aRef ], vsLine.join( "\n" ))[ 0 ].nIndent
);

// @proves s-fbqdbv
// @proves s-8c68b8
/* {#ut-8ekv3q} */ test( "advances indentation tabs to the next eight-column boundary", () => {
  expect( fnIndentFor({ nLine: 2, sKind: "implements" }, [
    "", "  \t// @implements s-aaaaaa"
  ])).toBe( 8 );
  expect( fnIndentFor({ nLine: 2, sKind: "implements" }, [
    "", "        \t// @implements s-aaaaaa"
  ])).toBe( 16 );
  expect( fnIndentFor({ nLine: 2, sKind: "implements" }, [
    "", " \t // @implements s-aaaaaa"
  ])).toBe( 9 );
  expect( fnIndentFor({ nLine: 1, nRegionLine: 2, sKind: "implements" }, [
    "ignored", "  // @implements s-aaaaaa"
  ])).toBe( 2 );
  expect( fnIndentFor({ nLine: 3, sText: "\t fallback",
    sKind: "implements" }, [ "one", "two" ])).toBe( 9 );
  expect( fnIndentFor({ nLine: 1, sKind: "implements" }, [
    "// @implements s-aaaaaa"
  ])).toBe( 0 );
});
