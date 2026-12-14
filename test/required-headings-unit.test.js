"use strict";

const {
  fsKindForLine, fbBlockEnds
} = require( "../scripts/artifact-markdown-structure.js" );

// @proves s-b1flmr
/* {#ut-p14r9v} */ test( "Required headings and following lines use ordinary block classification", () => {
  for( const sHeading of [ "## Required cases", "### Required: the manager" ]){
    expect( fsKindForLine( sHeading, null )).toBe( "heading" );
    expect( fbBlockEnds( sHeading )).toBe( true );
  }

  expect( fsKindForLine( "Required cases:", null )).toBe( "text" );
  expect( fbBlockEnds( "Required cases:" )).toBe( false );

  const sMarkedBullet = "* `marker-bare-id` — the case holds.";
  expect( fsKindForLine( sMarkedBullet, null )).toBe( "bullet" );
  expect( fbBlockEnds( sMarkedBullet )).toBe( true );
});
