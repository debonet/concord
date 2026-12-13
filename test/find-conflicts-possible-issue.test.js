"use strict";

const assert = require( "assert" );
const { fsPossibleIssue } = require( "../scripts/find-conflicts-report.js" );

// @proves s-vf9dot
/* {#ut-70xxq1} */ test( "possible-issue text names shared evidence and asks for scope comparison", () => {
  assert.strictEqual( fsPossibleIssue({
    asAnchor: [ "src/cache.js", "test/cache.test.js:38" ],
    asSharedTerms: [ "cache", "empty request" ]
  }), "The claims share implementation or test anchors (src/cache.js, test/cache.test.js:38) "
    + "and indexed terms (cache, empty request). Compare scope and conditions to determine "
    + "whether both claims can be true." );
});
