"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fzMain } = require( "../scripts/concord-init.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirTmp = path.join( sDirRepo, "tmp" );
const sPathConcord = path.join( sDirRepo, "bin", "concord" );
const asDirFixture = [];

const fsWriteProject = ( bWithStatement = false ) => {
  const sDirRoot = fs.mkdtempSync( path.join(
    sDirTmp, "concord-init-integrity-"
  ));
  asDirFixture.push( sDirRoot );
  fWriteConcord( sDirRoot );
  if( bWithStatement ){
    const sDirSpecs = path.join( sDirRoot, "specs" );
    fs.mkdirSync( sDirSpecs, { recursive: true });
    fs.writeFileSync( path.join( sDirSpecs, "a.md" ), [
      "# A", "", "Statement ids: complete", "", "## API", "",
      "* {#s-init01 <arch} A stable rule.", ""
    ].join( "\n" ));
  }
  return sDirRoot;
};

const faRunInit = ( sDirRoot, fSpawnSync ) => {
  let sOut = "";
  let sErr = "";
  const cExit = fzMain( [], sDirRoot,
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; },
    { sPackageRoot: sDirRepo, listFiles: () => [], spawnSync: fSpawnSync }
  );
  return { cExit, sOut, sErr };
};

const fRealRemapAndSuccessfulHook = ( asCommand ) => (
  ( sNode, vsArg, aOptions ) => {
    const sUtility = vsArg[ 1 ];
    asCommand.push( sUtility );
    if( sUtility === "remap" ){
      return spawnSync( sNode, vsArg, aOptions );
    }
    return { status: 0, stdout: "hook installed\n", stderr: "" };
  }
);

afterEach(() => {
  asDirFixture.splice( 0 ).forEach(( sDirRoot ) => (
    fs.rmSync( sDirRoot, { recursive: true, force: true })
  ));
});

// @spec modules/agent-skill/specs/agent-skill.md
// @proves s-6r8ua1
/* {#ut-46sokn} */ test( "records the integrity baseline with remap before hook installation and "
  + "preserves existing records", () => {
  const sDirRoot = fsWriteProject( true );
  const aInitialRemap = spawnSync( process.execPath,
    [ sPathConcord, "remap" ], { cwd: sDirRoot, encoding: "utf8" }
  );
  expect( aInitialRemap.status ).toBe( 0 );
  const sPathLedger = path.join(
    sDirRoot, ".concord", "specification-hashes.json"
  );
  const sLedgerBefore = fs.readFileSync( sPathLedger, "utf8" );
  const asCommand = [];

  const aResult = faRunInit(
    sDirRoot, fRealRemapAndSuccessfulHook( asCommand )
  );

  expect( aResult.cExit ).toBe( 0 );
  expect( asCommand ).toEqual([ "remap", "concord-hook" ]);
  expect( fs.readFileSync( sPathLedger, "utf8" )).toBe( sLedgerBefore );
});

// @proves s-q4m1x7
/* {#ut-ah3emt} */ test( "creates an empty integrity baseline when the project has no statements", () => {
  const sDirRoot = fsWriteProject();
  const asCommand = [];

  const aResult = faRunInit(
    sDirRoot, fRealRemapAndSuccessfulHook( asCommand )
  );
  const aLedger = JSON.parse( fs.readFileSync( path.join(
    sDirRoot, ".concord", "specification-hashes.json"
  ), "utf8" ));

  expect( aResult.cExit ).toBe( 0 );
  expect( asCommand ).toEqual([ "remap", "concord-hook" ]);
  expect( aLedger ).toEqual({ version: 2, statements: {} });
});

// @proves s-vd8n2c
/* {#ut-p38npv} */ test( "reports a remap failure and does not install the hook", () => {
  const sDirRoot = fsWriteProject();
  const asCommand = [];

  const aResult = faRunInit( sDirRoot, ( sNode, vsArg ) => {
    const sUtility = vsArg[ 1 ];
    asCommand.push( sUtility );
    return {
      status: 1,
      stdout: sUtility === "remap" ? "baseline refused\n" : "",
      stderr: sUtility === "remap" ? "invalid integrity record\n" : ""
    };
  });

  expect( aResult.cExit ).toBe( 1 );
  expect( asCommand ).toEqual([ "remap" ]);
  expect( aResult.sErr ).toContain( "baseline refused" );
  expect( aResult.sErr ).toContain( "invalid integrity record" );
  expect( aResult.sErr ).toContain( "hook installation was skipped" );
  expect( fs.existsSync( path.join( sDirRoot, ".githooks", "pre-commit" )))
    .toBe( false );
});
