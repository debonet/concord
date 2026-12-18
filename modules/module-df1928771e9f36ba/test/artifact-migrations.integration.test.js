"use strict";

const { fzSplitParts } = require( "../../../test/migration-test-api.js" );
const aMigration = require( "../../../test/migration-test-api.js" );

// @spec modules/module-df1928771e9f36ba/specs/artifact-migrations.md
// @proves s-618f2a
/* {#it-7p5m2d} */ test( "split-parts migration exposes its operation directly", () => {
  expect( Object.keys( aMigration )).toEqual([ "fzSplitParts" ]);
  expect( typeof fzSplitParts ).toBe( "function" );
});
