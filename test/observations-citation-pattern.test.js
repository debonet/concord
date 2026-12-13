"use strict";

const { reCitation } = require( "../scripts/spec-map-observations.js" );

// @proves s-uhmye6
/* {#ut-sbg5t6} */ test( "citation syntax matches six-character observation ids", () => {
  const sText = "[o-abc123] [o-z9x8y7] [o-abc12] [o-abcdefg] [O-abc123]";
  expect( Array.from( sText.matchAll( reCitation ), ( vs ) => vs[ 1 ] ))
    .toEqual([ "o-abc123", "o-z9x8y7" ]);
});
