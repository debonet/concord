"use strict";

const assert = require( "assert" );
const { fsCodeRegionKey } = require( "../scripts/context.js" );

// @proves s-qb1zch
// @proves s-hedgh3
/* {#ut-inz6av} */ test( "context code-region keys include source path, range, and directive-group location", () => {
  assert.strictEqual( fsCodeRegionKey({
    nSourceStartLine: 12, nSourceEndLine: 15, nRegionStart: 7,
    nScopeLine: 3, nLine: 2
  }, "src/feature.js" ), "src/feature.js:L12-L14@7" );
  assert.strictEqual( fsCodeRegionKey({
    nSourceStartLine: 4, nSourceEndLine: 5, nScopeLine: 9, nLine: 2
  }, "src/feature.js" ), "src/feature.js:L4-L4@9" );
  assert.strictEqual( fsCodeRegionKey({ nLine: 11 }, "src/whole.js" ),
    "src/whole.js:L1-L1@11" );
});
