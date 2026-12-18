"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/agents-sync.js" );

// @proves s-h1qxdb
// @proves s-048ffy
/* {#ut-ntlx43} */ test( "a hand-edited role is refused without changing target files", () => {
  const sDirScratch = fs.mkdtempSync(
    path.join( path.join( __dirname, "../../../tmp" ), "agents-sync-refusal-unit-" )
  );
  try{
    const sDirRoles = path.join( sDirScratch, "roles" );
    const sDirTarget = path.join( sDirScratch, "agents" );
    fs.mkdirSync( sDirRoles, { recursive: true });
    fs.writeFileSync( path.join( sDirRoles, "alpha.md" ), "# Alpha\n" );
    fs.writeFileSync(
      path.join( sDirRoles, "alpha.claude-frontmatter" ), "---\n"
    );
    fs.writeFileSync(
      path.join( sDirRoles, "alpha.codex-frontmatter" ),
      'name = "alpha"\ndescription = "Alpha"\n'
    );
    const vsArg = [ "--roles", "roles", "--dir", "agents" ];
    const aEnv = { HOME: sDirScratch, CODEX_HOME: sDirScratch };
    const fRun = ( fWrite, fWriteErr ) => fzMain(
      vsArg, sDirScratch, fWrite, fWriteErr, aEnv
    );

    fs.mkdirSync( sDirTarget, { recursive: true });
    fs.writeFileSync( path.join( sDirTarget, "alpha.md" ), "edited\n" );
    const vsBefore = fs.readdirSync( sDirTarget ).sort().map(( sName ) => [
      sName, fs.readFileSync( path.join( sDirTarget, sName ), "hex" )
    ]);
    let sStdout = "", sStderr = "";

    expect( fRun(
      ( s ) => { sStdout += s; }, ( s ) => { sStderr += s; }
    )).toBe( 2 );
    expect( sStdout ).toBe( "" );
    expect( sStderr ).toBe(
      "agents-sync: agents/alpha.md was edited since it was generated;"
        + " --force overwrites it\n"
    );
    expect( fs.readdirSync( sDirTarget ).sort().map(( sName ) => [
      sName, fs.readFileSync( path.join( sDirTarget, sName ), "hex" )
    ])).toEqual( vsBefore );
  }
  finally{
    fs.rmSync( sDirScratch, { recursive: true, force: true });
  }
});
