"use strict";

const { fsByHand } = require( "../../../test/migration-test-api.js" );

// @proves s-4y7ukm
/* {#ut-2epl0f} */ test( "formats the report for a reference left by hand", () => {
  expect( fsByHand( "src/feature.js", 17, "s-abc123" ) )
    .toBe( "src/feature.js:17  s-abc123  by hand\n" );
});
