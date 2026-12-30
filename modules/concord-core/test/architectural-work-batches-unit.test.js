"use strict";

const fs = require( "fs" );
const path = require( "path" );

const fsProjectText = ( sRelative ) => fs.readFileSync(
  path.resolve( __dirname, "../../..", sRelative ), "utf8"
);

// @proves s-iu1d3i
// @proves s-tbjngd
// @proves s-ij83le
// @proves s-u2obpm
// @proves s-kclw71
// @proves s-dy0usj
// @proves s-uz8h64
// @proves s-62cf0v
// @proves s-b3tyiy
// @proves s-vusvwd
// @proves s-587cyf
// @proves s-3khnhc
// @proves s-7pqv95
/* {#ut-h7zypv} */ test( "architectural work batch instructions stay aligned across shipped entry points", () => {
  const sAgents = fsProjectText( "AGENTS.md" );
  const sOrchestration = fsProjectText( "orchestration.md" );
  const sArchitect = fsProjectText( "roles/architect.md" );
  const sFixer = fsProjectText( "roles/fixer.md" );
  const sGuidance = fsProjectText( "guidance/concord-process.md" );
  const sReadme = fsProjectText( "README.md" );

  expect( sAgents ).toContain( ".concord/work-batches/<batch-id>.md" );
  expect( sAgents ).toMatch( /does not run or request.*full project suite/i );
  expect( sAgents ).toMatch( /does not run or request.*`?concord validate --full`?/i );
  expect( sOrchestration ).toContain( ".concord/work-batches/<batch-id>.md" );
  expect( sOrchestration ).toMatch( /cross.module (?:contract|interface)/i );
  expect( sArchitect ).toMatch( /one architect per independent affected module/i );
  expect( sArchitect ).toMatch( /settle each shared contract with one owner/i );
  expect( sFixer ).toMatch( /one fixer per independent module/i );
  expect( sFixer ).toMatch( /focused tests?/i );
  expect( sFixer ).toMatch( /does not run or request.*full project (?:test )?suite/i );
  expect( sGuidance ).toMatch( /reassign only after the prior agent is confirmed stopped/i );
  expect( sReadme ).toContain( ".concord/work-batches/<batch-id>.md" );
});
