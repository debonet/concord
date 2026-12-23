"use strict";

const { fsLineForUnbacked } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-0yoabr
// @proves s-fsp1a2
/* {#ut-yglvik} */ test( "formats an unbacked guard with its location, region, id and spec path", () => {
  expect( fsLineForUnbacked({
    sPath: "test/example.test.js",
    nLine: 7,
    nSourceStartLine: 10,
    nSourceEndLine: 14,
    sId: "s-abc123",
    aStmt: { sPath: "specs/example.md" }
  })).toBe( "test/example.test.js:7  lines 10-13  s-abc123  specs/example.md" );
});
