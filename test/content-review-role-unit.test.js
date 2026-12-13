"use strict";

const assert = require( "node:assert/strict" );
const fs = require( "node:fs" );
const path = require( "node:path" );

const sRole = fs.readFileSync(
  path.join( __dirname, "..", "roles", "content-reviewer.md" ), "utf8"
);

// @proves s-u0vjti
// @proves s-ps31xh
/* {#ut-d392j9} */ test( "content reviewer is read-only and does not infer missing human intent", () => {
  assert.match( sRole, /You are read-only: you do not edit project files or review records/ );
  assert.match( sRole, /Do not invent a referent or treat a plausible guess as human intent/ );
  assert.match( sRole, /Do not mark a finding adequate because tests pass or links resolve/ );
  assert.match( sRole, /do not run `--mark` or alter the review records/ );
});
