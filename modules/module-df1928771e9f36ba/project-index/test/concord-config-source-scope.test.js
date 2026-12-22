"use strict";

const { fnPrefixMatched } = require( "../scripts/concord-path-scope.js" );

// @proves s-pmq9t1
/* {#ut-931qu3} */ test( "source directory patterns match complete path segments", () => {
  expect( fnPrefixMatched([ "src", "index.js" ], "src" )).toBe( 1 );
  expect( fnPrefixMatched(
    [ "packages", "web", "src", "index.js" ], "packages/*/src"
  )).toBe( 3 );
  expect( fnPrefixMatched([ "src-other", "index.js" ], "src" )).toBe( -1 );
  expect( fnPrefixMatched([ "packages" ], "packages/*" )).toBe( -1 );
});
