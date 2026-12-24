"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @spec modules/agent-skill/specs/agent-skill.md
// @spec modules/agent-skill/specs/agent-skill.md
// @proves s-ualukl
// @proves s-d4se09
// @proves s-oezcv3
// @proves s-esozkg
// @proves s-veo7z2
/* {#ut-aerydu} */ test( "init validates its entry arguments and root, then initializes without a skill", () => {
  const sDirScratch = fs.mkdtempSync( path.join(
    sDirRepo, "tmp", "concord-init-entry-"
  ));
  const sRoot = path.join( sDirScratch, "project" );
  const sPackageRoot = path.join( sDirScratch, "package" );
  fs.mkdirSync( sRoot );
  fs.mkdirSync( path.join( sPackageRoot, "guidance", "concord-defaults" ), {
    recursive: true
  });
  fs.writeFileSync( path.join( sPackageRoot, "AGENTS.md" ), "# Concord\n" );
  fs.writeFileSync( path.join(
    sPackageRoot, "guidance", "concord-defaults", "modularity.md"
  ), "# Default guidance\n" );
  const fRun = ( vsArg, sDir = sRoot ) => {
    let sOut = "";
    let sErr = "";
    const cExit = fzMain( vsArg, sDir,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
        sPackageRoot,
        listFiles: () => [],
        spawnSync: () => ({ status: 0, stdout: "", stderr: "" }),
        bSkipHookInstall: true
      }
    );
    return { cExit, sOut, sErr };
  };

  try{
    const aArgs = fRun([ "--help" ]);
    expect( aArgs.cExit ).toBe( 2 );
    expect( aArgs.sErr ).toBe( "usage: concord init\n" );
    expect( fs.existsSync( path.join( sRoot, "concord.json" ))).toBe( false );

    const sMissing = path.join( sDirScratch, "missing" );
    const aMissing = fRun( [], sMissing );
    expect( aMissing.cExit ).toBe( 2 );
    expect( aMissing.sErr ).toContain( "not a project directory" );
    expect( fs.existsSync( sMissing )).toBe( false );

    const aInit = fRun( [] );
    expect( aInit.cExit ).toBe( 0 );
    expect( aInit.sErr ).toBe( "" );
    expect( fs.existsSync( path.join( sRoot, "concord.json" ))).toBe( true );
    expect( fs.existsSync( path.join( sRoot, "AGENTS.md" ))).toBe( true );
    expect( fs.existsSync( path.join(
      sRoot, ".agents", "skills", "concord", "SKILL.md"
    ))).toBe( false );
    expect( aInit.sOut ).toContain( "Concord initialized in " + sRoot );
  } finally{
    fs.rmSync( sDirScratch, { recursive: true, force: true });
  }
});
