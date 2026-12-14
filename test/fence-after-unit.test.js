"use strict";

const { fsFenceAfter } = require( "../scripts/artifact-markdown-structure.js" );

// @proves s-jg7ill
/* {#ut-hcytvf} */ test( "fence transition accepts valid open and close lines only", () => {
  expect( fsFenceAfter( "~~~text attributes", null )).toBe( "~~~" );
  expect( fsFenceAfter( "  ````  ", "```" )).toBe( null );

  expect( fsFenceAfter( "~~", "~~~" )).toBe( "~~~" );
  expect( fsFenceAfter( "~~~text", "~~~" )).toBe( "~~~" );
  expect( fsFenceAfter( "~~~", "```" )).toBe( "```" );
  expect( fsFenceAfter( "plain", null )).toBe( null );
});
