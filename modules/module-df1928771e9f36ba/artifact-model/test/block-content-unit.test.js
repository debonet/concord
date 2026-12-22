"use strict";

const {
  fvaBlockForKind, fnColForLine, faTextForBlock
} = require( "../scripts/artifact-markdown-structure.js" );

// @proves s-ilmml1
/* {#ut-tlw5xs} */ test( "block kinds group continuation lines and exclude list and quote leaders", () => {
  expect( fvaBlockForKind([
    "heading", "blank", "bullet", "text", "text", "bullet", "text",
    "blank", "text", "text", "table", "text", "fence", "text"
  ])).toEqual([
    { sKind: "heading", vnLine: [ 0 ] },
    { sKind: "bullet", vnLine: [ 2, 3, 4 ] },
    { sKind: "bullet", vnLine: [ 5, 6 ] },
    { sKind: "paragraph", vnLine: [ 8, 9 ] },
    { sKind: "table", vnLine: [ 10 ] },
    { sKind: "paragraph", vnLine: [ 11 ] },
    { sKind: "paragraph", vnLine: [ 13 ] }
  ]);

  expect( fnColForLine( "  * item", true )).toBe( 3 );
  expect( fnColForLine( ">> quoted text", false )).toBe( 2 );
  expect( fnColForLine( "plain text", false )).toBe( 0 );
  expect( fnColForLine( "  * item", false )).toBe( 0 );
});

// @proves s-ilmml1
/* {#ut-g4f88n} */ test( "normalizes a block and records original source offsets", () => {
  const aBullet = faTextForBlock({ sKind: "bullet", vnLine: [ 0, 1 ] }, [
    "  * first item", "  continuation"
  ]);
  expect( aBullet.sText ).toBe( " first item\n  continuation" );
  expect( aBullet.vaSeg ).toEqual([
    { nLine: 0, nCol: 3, nStart: 0 },
    { nLine: 1, nCol: 0, nStart: 12 }
  ]);

  const aQuote = faTextForBlock({ sKind: "paragraph", vnLine: [ 0, 1 ] }, [
    "> first line", ">> second line"
  ]);
  expect( aQuote.sText ).toBe( " first line\n second line" );
  expect( aQuote.vaSeg ).toEqual([
    { nLine: 0, nCol: 1, nStart: 0 },
    { nLine: 1, nCol: 2, nStart: 12 }
  ]);
});
