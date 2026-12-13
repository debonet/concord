"use strict";

const { fsNormal } = require( "../scripts/spec-map-index.js" );

// @proves s-3bftr3
// @proves s-qln1ta
/* {#ut-xplohv} */ test( "text normalization collapses whitespace and trims both ends", () => {
  expect( fsNormal( " \tA   B\nC\r\nD\u00a0E  " )).toBe( "A B C D E" );
});
