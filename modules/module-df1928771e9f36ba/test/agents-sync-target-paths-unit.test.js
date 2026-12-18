"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/agents-sync.js" );

// @proves s-pite2d
/* {#ut-d8560h} */ test( "fzMain selects the default, environment, and explicit target paths", () => {
  const sDirScratch = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/agents-sync-target-paths-" )
  );
  const sDirWork = path.join( sDirScratch, "work" );
  const sDirRoles = path.join( sDirWork, "roles" );
  const sDirHome = path.join( sDirScratch, "home" );
  const sDirCustomCodex = path.join( sDirScratch, "custom-codex-home" );
  const sDirExplicit = path.join( sDirScratch, "explicit-agents" );
  fs.mkdirSync( sDirRoles, { recursive: true });
  fs.writeFileSync( path.join( sDirRoles, "alpha.md" ), "# Alpha\n" );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.claude-frontmatter" ),
    "---\nname: alpha\n---\n"
  );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.codex-frontmatter" ),
    'name = "alpha"\ndescription = "Alpha"\n'
  );

  const fRun = ( vsArg, aEnv ) => {
    let sStdout = "", sStderr = "";
    const cExit = fzMain(
      [ "--roles", "roles" ].concat( vsArg ),
      sDirWork,
      ( sText ) => { sStdout += sText; },
      ( sText ) => { sStderr += sText; },
      aEnv
    );
    expect( cExit ).toBe( 0 );
    expect( sStderr ).toBe( "" );
    return sStdout;
  };
  const fbNamesPath = ( sOutput, sPath ) => sOutput.split( "\n" )
    .some(( sLine ) => sLine.endsWith( sPath ));

  try{
    const sDefault = fRun( [], { HOME: sDirHome });
    expect( fbNamesPath(
      sDefault, path.join( sDirHome, ".claude", "agents", "alpha.md" )
    )).toBe( true );
    expect( fbNamesPath(
      sDefault, path.join( sDirHome, ".codex", "agents", "alpha.toml" )
    )).toBe( true );
    expect( fs.existsSync(
      path.join( sDirHome, ".claude", "agents", "alpha.md" )
    )).toBe( true );
    expect( fs.existsSync(
      path.join( sDirHome, ".codex", "agents", "alpha.toml" )
    )).toBe( true );

    const sEnvironment = fRun( [], {
      HOME: sDirHome, CODEX_HOME: sDirCustomCodex
    });
    expect( fbNamesPath(
      sEnvironment, path.join( sDirHome, ".claude", "agents", "alpha.md" )
    )).toBe( true );
    expect( fbNamesPath(
      sEnvironment, path.join( sDirCustomCodex, "agents", "alpha.toml" )
    )).toBe( true );
    expect( fs.existsSync(
      path.join( sDirHome, ".claude", "agents", "alpha.md" )
    )).toBe( true );
    expect( fs.existsSync(
      path.join( sDirCustomCodex, "agents", "alpha.toml" )
    )).toBe( true );

    const sExplicit = fRun( [ "--dir", sDirExplicit ], { HOME: sDirHome });
    expect( fbNamesPath(
      sExplicit, path.join( sDirExplicit, "alpha.md" )
    )).toBe( true );
    expect( fbNamesPath(
      sExplicit, path.join( sDirExplicit, "alpha.toml" )
    )).toBe( true );
    expect( fs.existsSync( path.join( sDirExplicit, "alpha.md" ))).toBe( true );
    expect( fs.existsSync( path.join( sDirExplicit, "alpha.toml" ))).toBe( true );
  } finally{
    fs.rmSync( sDirScratch, { recursive: true, force: true });
  }
});
