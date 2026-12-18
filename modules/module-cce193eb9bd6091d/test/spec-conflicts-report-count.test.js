"use strict";

const assert = require( "assert" );
const { fsReportCount } = require( "../scripts/find-conflicts-report.js" );

// @proves s-j5m8r0
/* {#ut-p7qt41} */ test( "count report formats an eligible count as a decimal integer and newline", () => {
  [ 0, 1, 27, 1000 ].forEach(( nCount ) => {
    assert.strictEqual( fsReportCount( nCount ), `${nCount}\n` );
  });
});
