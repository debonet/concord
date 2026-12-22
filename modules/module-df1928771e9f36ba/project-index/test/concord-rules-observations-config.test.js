"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @proves s-nd0f73
/* {#ut-cf5e28} */ test( "rules files cannot name the observations file", () => {
  expect( faConfigForText( fsConcordJson({
    rules_files: [ "AGENTS.md" ]
  })).sProblem ).toBeNull();
  expect( faConfigForText( fsConcordJson({
    observations_file: "notes/observations.md",
    rules_files: [ "AGENTS.md", "CLAUDE.md" ]
  })).sProblem ).toBeNull();

  const aInvalid = faConfigForText( fsConcordJson({
    observations_file: "notes/observations.md",
    rules_files: [ "AGENTS.md", "notes/observations.md" ]
  }));
  expect( aInvalid.aConfig ).toBeNull();
  expect( aInvalid.sProblem ).toContain( "rules_files names the observations file" );
});
