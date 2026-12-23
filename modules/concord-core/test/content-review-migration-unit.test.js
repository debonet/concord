"use strict";

const assert = require( "node:assert/strict" );
const fs = require( "node:fs" );
const path = require( "node:path" );

const sMigration = fs.readFileSync(
  path.join( __dirname, "../../../docs/migration-20261203.md" ), "utf8"
);

// @proves s-65go90
// @proves s-pwk5mn
// @proves s-nnu108
// @proves s-1xokz9
// @proves s-6lhni1
/* {#ut-eczd8e} */ test( "content-review migration requires review and remediation before completion", () => {
  assert.match( sMigration, /Before recording this migration as complete/ );
  assert.match( sMigration, /review every current motive and\s+specification statement/i );
  assert.match( sMigration, /Resolve every verdict other than `adequate`/ );
  assert.match( sMigration, /`human-clarification` or `unclear`, ask the human/ );
  assert.match( sMigration, /Do not mark the migration complete while the\s+clarification is outstanding/ );
  assert.match( sMigration, /Review every new or changed candidate produced by remediation/ );
});
