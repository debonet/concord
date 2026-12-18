"use strict";

const aMigration = require( "../../../test/migration-test-api.js" );
const { faSplitParts } = require( "../scripts/artifact-split-parts.js" );

// @proves s-618f2a
/* {#ut-x9w2na} */ test( "split-parts factory returns its operation without injected dependencies", () => {
  expect( faSplitParts.length ).toBe( 0 );
  expect( Object.keys( faSplitParts() )).toEqual([ "fzSplitParts" ]);
});
