"use strict";

const assert = require( "assert" );
const { fvsToken } = require( "../scripts/find-conflicts-scoring.js" );

// @spec modules/module-cce193eb9bd6091d/specs/conflict-detection/spec-conflicts.md
// @proves s-g0vx2v
/* {#ut-3m8oys} */ test( "claim tokens split camel case and delimiters, lowercase, and deduplicate", () => {
  assert.deepStrictEqual(
    fvsToken( "cacheKey cache_key FOO! 2FA cacheKey" ),
    [ "cache", "key", "foo", "2", "fa" ]
  );
});
