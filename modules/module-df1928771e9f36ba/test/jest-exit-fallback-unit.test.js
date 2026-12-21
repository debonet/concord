"use strict";

const assert = require( "node:assert/strict" );
const { fnJestExitCode } = require( "../scripts/run-jest.js" );

// @proves s-n5x9d1
/* {#ut-58mgpt} */ test( "Jest results without a status or recognized signal fail closed", () => {
  assert.equal( fnJestExitCode({}), 1 );
  assert.equal( fnJestExitCode({ status: null, signal: "UNKNOWN" }), 1 );
});
