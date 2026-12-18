"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/agents-sync.js" );

const sDirScratch = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "agents-sync-command-boundary-" + process.pid
);
const sDirRoles = path.join( sDirScratch, "roles" );
const sDirTarget = path.join( sDirScratch, "agents" );

afterEach(() => fs.rmSync( sDirScratch, { recursive: true, force: true }));

// @proves s-jlo94e
// @proves s-ab1xqm
// @proves s-jmhct4
/* {#it-giku3m} */ test( "the command writes exact Claude and Codex bytes and reports outputs in order", () => {
  fs.mkdirSync( sDirRoles, { recursive: true });
  fs.writeFileSync( path.join( sDirRoles, "alpha.md" ), "# Alpha\n" );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.claude-frontmatter" ),
    "---\nname: alpha\n---\n"
  );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.codex-frontmatter" ),
    'name = "alpha"\ndescription = "alpha role"\n'
  );

  let sStdout = "", sStderr = "";
  const cExit = fzMain(
    [ "--roles", "roles", "--dir", "agents" ],
    sDirScratch,
    ( sText ) => { sStdout += sText; },
    ( sText ) => { sStderr += sText; },
    { HOME: sDirScratch, CODEX_HOME: path.join( sDirScratch, ".codex" ) }
  );

  expect( cExit ).toBe( 0 );
  expect( sStderr ).toBe( "" );
  expect( sStdout ).toBe(
    "wrote agents/alpha.md\nwrote agents/alpha.toml\n"
  );
  expect( fs.readFileSync( path.join( sDirTarget, "alpha.md" ))).toEqual(
    Buffer.from( "---\nname: alpha\n---\n# Alpha\n" )
  );
  expect( fs.readFileSync( path.join( sDirTarget, "alpha.toml" ))).toEqual(
    Buffer.from(
      'name = "alpha"\ndescription = "alpha role"\n'
        + 'developer_instructions = "# Alpha\\n"\n'
    )
  );
});
