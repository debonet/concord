"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @proves s-hrjjx9
// @proves s-u066m4
/* {#ut-emnafa} */ test( "keeps the skill as a route to rules and preserves the AGENTS fallback", () => {
  const sSkill = fs.readFileSync(
    path.join( __dirname, "..", "skills", "concord", "SKILL.md" ), "utf8"
  );

  expect( sSkill ).toContain(
    "This skill only routes you to them; it does not replace or duplicate their rules."
  );
  expect( sSkill ).toContain(
    "Projects whose agents do not support skills continue to use `AGENTS.md` directly."
  );
});

// @proves s-la30r5
/* {#ut-85v8w3} */ test( "skill activation description requires the Concord adoption line", () => {
  const sSkill = fs.readFileSync(
    path.join( __dirname, "..", "skills", "concord", "SKILL.md" ), "utf8"
  );
  const sDescription = sSkill.match( /^description: (.+)$/m )?.[ 1 ];

  expect( sDescription ).toContain( "Use when the current project adopts Concord" );
  expect( sDescription ).toContain(
    "as indicated by the Concord adoption line in its root AGENTS.md"
  );
});
