"use strict";

const assert = require( "node:assert/strict" );
const fs = require( "node:fs" );
const path = require( "node:path" );

const sSkillPath = path.join( __dirname, "..", "skills", "concord", "SKILL.md" );
const sSidecarPath = sSkillPath + ".concord";

// @proves s-wt0i3l
/* {#ut-vewsdi} */ test( "Concord annotations live in the skill sidecar, not the published skill text", () => {
  const sSkill = fs.readFileSync( sSkillPath, "utf8" );
  const sSidecar = fs.readFileSync( sSidecarPath, "utf8" );

  assert.doesNotMatch( sSkill, /@(?:implements|tested-by|proves)|#im-/ );
  assert.match( sSidecar, /\+@implements s-la30r5/ );
  assert.match( sSidecar, /\+@implements s-wt0i3l/ );
});
