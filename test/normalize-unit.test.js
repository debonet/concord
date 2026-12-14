"use strict";

const { fsNormal } = require( "../scripts/artifact-text-identity.js" );

// @proves s-3bftr3
// @proves s-qln1ta
// @proves s-d6ed88
/* {#ut-xplohv} */ test( "text normalization collapses whitespace and trims both ends", () => {
  const sNormalized = fsNormal( " \tA   B\nC\r\nD\u00a0E  " );
  expect( sNormalized ).toBe( "A B C D E" );
  expect( fsNormal( "" )).toBe( "" );
  expect( fsNormal( " \t\n\u00a0 " )).toBe( "" );
  expect( fsNormal( sNormalized )).toBe( sNormalized );
});
