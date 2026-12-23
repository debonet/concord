"use strict";

const { fsLineSidImplements } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-e6bz23
// @proves s-b9q7x3
/* {#ut-cl8vd9} */ test( "formats implementation references with a bare statement id, place, region, state, and test kind", () => {
  expect( fsLineSidImplements({
    sPath: "src/alpha.js", nLine: 4,
    nSourceStartLine: 8, nSourceEndLine: 12,
    sTarget: "s-alpha1", sStamp: "1234abc", sReason: null, bTest: true
  })).toBe( "src/alpha.js:4  lines 8-11  s-alpha1  current  test" );

  expect( fsLineSidImplements({
    sPath: "src/beta.js", nLine: 9, sTarget: "s-beta01", sStamp: "9876def",
    sReason: "stale hash", bTest: false
  })).toBe( "src/beta.js:9  s-beta01  stale hash" );
});
