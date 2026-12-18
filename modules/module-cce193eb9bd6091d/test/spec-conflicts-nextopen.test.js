// @spec modules/module-cce193eb9bd6091d/specs/conflict-detection/spec-conflicts.md
"use strict";
const assert = require( "assert" );
const { sNextOpenInstructions } = require( "../scripts/find-conflicts-report.js" );

// @proves s-8utq9p
/* {#ut-052ig6} */ test( "nextopen instructions specify the caller's resolution steps", () => {
  assert.match( sNextOpenInstructions, /start the architect\/fixer process/i );
  assert.match( sNextOpenInstructions, /mark it resolved only after the correction is integrated/i );
  assert.match( sNextOpenInstructions, /mark it incorrect/i );
  assert.match( sNextOpenInstructions, /mark it open again.*raise it with the human operator/i );
  assert.match( sNextOpenInstructions, /run the response's `next_command`/i );
});
