"use strict";

const assert = require( "assert" );
const { faPublicAnchors } = require( "../scripts/find-conflicts-report.js" );

// @proves s-p2gsl1
/* {#ut-o3xn5z} */ test( "conflict candidate anchors retain file paths and test source lines", () => {
  assert.deepStrictEqual( faPublicAnchors({
    asAnchor: [
      "code:src/cache.js",
      "test:test/cache.test.js:38",
      "test:worktree:with:colons/test/other.test.js:104",
      "m:m-aaaaaa"
    ]
  }), {
    implementation_files: [ "src/cache.js" ],
    test_units: [
      { path: "test/cache.test.js", line: 38 },
      { path: "worktree:with:colons/test/other.test.js", line: 104 }
    ]
  });
  assert.deepStrictEqual( faPublicAnchors({ asAnchor: [] }), {
    implementation_files: [], test_units: []
  });
});
