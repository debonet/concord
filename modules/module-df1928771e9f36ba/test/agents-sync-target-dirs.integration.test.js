"use strict";

const fs = require( "node:fs" );
const path = require( "node:path" );
const { fzMain } = require( "../scripts/agents-sync.js" );

// @proves s-jlo94e
// @proves s-ab1xqm
// @proves s-jmhct4
/* {#it-9pkpwd} */ test( "one run writes both agent tools' files", () => {
  const sDirScratch = path.join(
    require("path").resolve(__dirname, "../../../test"), "..", "tmp", "agents-sync-all-tools-unit-" + process.pid
  );
  const sDirHome = path.join( sDirScratch, "home" );
  const sDirRoles = path.join( sDirScratch, "roles" );
  const sFileRecord = ".concord-agents-sync.json";
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirHome, { recursive: true });
  fs.mkdirSync( sDirRoles, { recursive: true });
  fs.writeFileSync( path.join( sDirRoles, "alpha.md" ), "# Alpha\n" );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.claude-frontmatter" ),
    "---\nname: alpha\n---\n"
  );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.codex-frontmatter" ),
    'name = "alpha"\ndescription = "Alpha role"\n'
  );
  let sStdout = "", sStderr = "";
  let cExit;
  try{
    cExit = fzMain(
      [ "--roles", "roles" ], sDirScratch,
      ( s ) => { sStdout += s; }, ( s ) => { sStderr += s; },
      { HOME: sDirHome, CODEX_HOME: path.join( sDirHome, ".codex" ) }
    );

    expect( cExit ).toBe( 0 );
    expect( sStderr ).toBe( "" );
    expect( sStdout ).toBe(
      "wrote " + path.join( sDirHome, ".claude", "agents", "alpha.md" )
        + "\nwrote " + path.join( sDirHome, ".codex", "agents", "alpha.toml" )
        + "\n"
    );
    expect( fs.readdirSync( path.join( sDirHome, ".claude", "agents" )).sort())
      .toEqual([ sFileRecord, "alpha.md" ]);
    expect( fs.readdirSync( path.join( sDirHome, ".codex", "agents" )).sort())
      .toEqual([ sFileRecord, "alpha.toml" ]);
    expect( fs.readFileSync(
      path.join( sDirHome, ".claude", "agents", "alpha.md" )
    )).toEqual(Buffer.from( "---\nname: alpha\n---\n# Alpha\n" ));
    expect( fs.readFileSync(
      path.join( sDirHome, ".codex", "agents", "alpha.toml" )
    )).toEqual(Buffer.from(
      'name = "alpha"\ndescription = "Alpha role"\n'
        + 'developer_instructions = "# Alpha\\n"\n'
    ));
  }
  finally{ fs.rmSync( sDirScratch, { recursive: true, force: true });}
});
