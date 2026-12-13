"use strict";

const { fnAfterTable, fnAfterSticky } = require( "../scripts/spec-map-index.js" );

// @proves s-k9c32y
/* {#ut-vwrshz} */ test( "scans bracket and template groups and advances sticky matches", () => {
  const sBracket = "[[\"alpha\", 1]]( \"case\" )";
  expect( fnAfterTable( sBracket, 0 )).toBe( sBracket.indexOf( "( \"case\" )" ));
  expect( fnAfterTable( "[[\"alpha\", 1]", 0 )).toBe( "[[\"alpha\", 1]".length );

  const sTemplate = "`table ${value}`( \"case\" )";
  expect( fnAfterTable( sTemplate, 0 )).toBe( sTemplate.indexOf( "( \"case\" )" ));
  expect( fnAfterTable( "`unclosed template", 0 )).toBe( "`unclosed template".length );

  const reSpace = /\s+/g;
  expect( fnAfterSticky( reSpace, "x  y", 1 )).toBe( 3 );
  expect( reSpace.lastIndex ).toBe( 3 );
  expect( fnAfterSticky( reSpace, "x", 1 )).toBe( -1 );
  expect( reSpace.lastIndex ).toBe( 0 );
});
