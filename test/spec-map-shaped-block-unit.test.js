"use strict";

const { fbShaped } = require( "../scripts/spec-map-index.js" );

// @proves s-b1flmr
// @proves s-tv24sx
/* {#ut-o7ooy1} */ test( "classifies statement-shaped blocks by kind, heading, and lead", () => {
  const fCheck = ( sKind, sH2, sLead ) => fbShaped(
    { vxH2: [ null, null, sH2 ] },
    { vnLine: [ 2 ], sKind },
    sLead
  );

  expect( fCheck( "paragraph", "## API", "A complete behavior." )).toBe( true );
  expect( fCheck( "bullet", "## Required cases", "The edge case holds." ))
    .toBe( true );

  expect( fCheck( "heading", "## API", "A behavior." )).toBe( false );
  expect( fCheck( "table", "## API", "A behavior." )).toBe( false );
  expect( fCheck( "paragraph", null, "A behavior." )).toBe( false );
  expect( fCheck( "bullet", "## Purpose", "A behavior." )).toBe( false );
  expect( fCheck( "bullet", "## Dependencies", "A behavior." )).toBe( false );
  expect( fCheck( "paragraph", "## API", "---" )).toBe( false );
  expect( fCheck( "bullet", "## API", "A category:" )).toBe( false );
});
