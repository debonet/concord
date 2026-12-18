"use strict";

const assert = require( "node:assert/strict" );
const fs = require( "node:fs" );
const path = require( "node:path" );

const sAgents = fs.readFileSync(
  path.join( __dirname, "../../../AGENTS.md" ), "utf8"
);

// @proves s-7hxhcm
/* {#ut-ay5mmb} */ test( "coordinator records reviewer verdicts and dispatches while work remains", () => {
  const nStart = sAgents.indexOf( "16. **Review statement granularity and motive context.**" );
  assert.notStrictEqual( nStart, -1 );
  const sInstruction = sAgents.slice( nStart );
  assert.match( sInstruction, /launch parallel generated `content-reviewer` agents/ );
  assert.match( sInstruction, /records the verdict with `--mark <id>/ );
  assert.match( sInstruction, /ask the human when a motive's referent cannot be established/ );
});
