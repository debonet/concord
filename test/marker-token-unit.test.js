"use strict";

const { reMarkerToken } = require( "../scripts/artifact-reference-syntax.js" );

// @proves s-eab7vh
// @proves s-l2muht
// @proves s-s0x8ie
// @proves s-ptc52y
// @proves s-w2zn7d
/* {#ut-4is82h} */ test( "tokenizes roots, surfaces, probes, and guidance audiences", () => {
  reMarkerToken.lastIndex = 0;
  const vaStatement = reMarkerToken.exec(
    "{#s-abc123 <arch,s-def456 surface=browser probe}"
  );
  expect( vaStatement[ 0 ]).toBe(
    "{#s-abc123 <arch,s-def456 surface=browser probe}"
  );
  expect( vaStatement[ 2 ]).toBe( "arch,s-def456" );
  expect( vaStatement[ 5 ]).toBe( "browser" );
  expect( vaStatement[ 10 ]).toBe( " probe" );
  expect( vaStatement[ 12 ]).toBe( "}" );

  reMarkerToken.lastIndex = 0;
  const vaGuidance = reMarkerToken.exec(
    "{#g-ghi789 <arch for=architect,fixer}"
  );
  expect( vaGuidance[ 2 ]).toBe( "arch" );
  expect( vaGuidance[ 7 ]).toBe( "architect,fixer" );
});
