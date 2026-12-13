"use strict";

const { faRegionIndent } = require( "../scripts/spec-map-index.js" );

// @proves s-fbqdbv
/* {#ut-8ekv3q} */ test( "advances indentation tabs to the next eight-column boundary", () => {
  expect( faRegionIndent({ nLine: 2 }, [ "", "  \tgroup" ])).toBe( 8 );
  expect( faRegionIndent({ nLine: 2 }, [ "", "        \tgroup" ])).toBe( 16 );
  expect( faRegionIndent({ nLine: 2 }, [ "", " \t group" ])).toBe( 9 );
  expect( faRegionIndent({ nLine: 1, nRegionLine: 2 }, [
    "ignored", "  nested"
  ])).toBe( 2 );
  expect( faRegionIndent({ nLine: 3, sText: "\t fallback" }, [ "one", "two" ]))
    .toBe( 9 );
  expect( faRegionIndent({ nLine: 1 }, [ "plain" ])).toBe( 0 );
});
