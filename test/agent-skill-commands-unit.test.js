"use strict";

const fs = require( "fs" );
const path = require( "path" );
const sAgents = fs.readFileSync(
  path.join( __dirname, "..", "AGENTS.md" ), "utf8"
);

// @proves s-8sc4e5
// @proves s-0kz9pp
/* {#ut-f8z0n7} */ test( "routes the four common Concord tasks to their commands", () => {
  const sSkill = fs.readFileSync(
    path.join( __dirname, "..", "skills", "concord", "SKILL.md" ), "utf8"
  );

  expect( sSkill ).toContain( "`concord diagnostics` for the project-wide report." );
  expect( sSkill ).toContain( "`concord query` for targeted lookups." );
  expect( sSkill ).toContain( "`concord validate` for the project gate." );
  expect( sSkill ).toContain( "`concord migrate` for migrations." );
  expect( sSkill ).not.toContain( "spec-map" );
  expect( sAgents ).not.toContain( "concord spec-map" );
});
