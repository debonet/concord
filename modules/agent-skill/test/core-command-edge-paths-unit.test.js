// @------
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain: fzInit, faDefaultGuidanceUpdate } = require( "../scripts/concord-init.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

const faRunInitForPackageRoot = ( sPackageRoot ) => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "init-defaults-missing-" ));
  fWriteConcord( sRoot, {
    intent_directories: [ "intent" ], guidance_directories: [ "guidance" ]
  });
  fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
  const sConfigPath = path.join( sRoot, "concord.json" );
  const sConfigBefore = fs.readFileSync( sConfigPath, "utf8" );
  const fWriteFile = jest.fn(( ...vaArg ) => fs.writeFileSync( ...vaArg ));
  const fMkdir = jest.fn(( ...vaArg ) => fs.mkdirSync( ...vaArg ));
  const fSpawn = jest.fn(() => ({ status: 0, stdout: "", stderr: "" }));
  let sErr = "";
  const cExit = fzInit( [], sRoot, () => {}, ( s ) => { sErr += s; }, {
    sPackageRoot, listFiles: () => [],
    writeFileSync: fWriteFile, mkdirSync: fMkdir, spawnSync: fSpawn
  });
  return { sRoot, sConfigPath, sConfigBefore, fWriteFile, fMkdir, fSpawn, sErr, cExit };
};

// @proves s-vd8n2c
/* {#ut-86h2xy} */ test( "init reports a thrown remap launch failure and skips hook installation", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "init-remap-throw-" ));
  try{
    fWriteConcord( sRoot );
    const vaCommand = [];
    let sErr = "";
    const cExit = fzInit( [], sRoot, () => {}, ( s ) => { sErr += s; }, {
      sPackageRoot: sDirRepo, listFiles: () => [],
      spawnSync: ( _sNode, vsArg ) => {
        vaCommand.push( vsArg[ 1 ] );
        throw new Error( "spawn unavailable" );
      }
    });
    expect( cExit ).toBe( 1 );
    expect( vaCommand ).toEqual([ "remap" ]);
    expect( sErr ).toContain( "spawn unavailable" );
    expect( sErr ).toContain( "hook installation was skipped" );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-1c92e8
/* {#ut-86h2ya} */ test( "init treats a directory at a packaged guidance file path as a conflict", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "guidance-target-directory-" ));
  const sRelative = "guidance/concord-defaults/modularity.md";
  const sTarget = path.join( sRoot, sRelative );
  try{
    fs.mkdirSync( sTarget, { recursive: true });
    fs.writeFileSync( path.join( sTarget, "project-owned.txt" ), "keep\n" );
    const aUpdate = faDefaultGuidanceUpdate(
      sRoot, sDirRepo, { intent_directories: [ "intent" ], guidance_directories: [ "guidance" ] },
      fs.existsSync, fs.readFileSync
    );
    expect( aUpdate.vaWrite ).toEqual([]);
    expect( aUpdate.vsProblem ).toEqual([
      sRelative + " conflicts with a packaged default guidance file"
    ]);
    expect( fs.readFileSync( path.join( sTarget, "project-owned.txt" ), "utf8" ))
      .toBe( "keep\n" );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-7p4m2k
/* {#ut-86h2yc} */ test( "init refuses a missing packaged defaults directory before setup writes", () => {
  const sPackageRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "package-no-defaults-" ));
  fs.writeFileSync( path.join( sPackageRoot, "AGENTS.md" ), "# Package instructions\n" );
  let aRun;
  try{
    aRun = faRunInitForPackageRoot( sPackageRoot );
    expect( aRun.cExit ).toBe( 1 );
    expect( aRun.sErr ).toContain( "packaged default guidance directory is missing" );
    expect( fs.readFileSync( aRun.sConfigPath, "utf8" )).toBe( aRun.sConfigBefore );
    expect( fs.existsSync( path.join( aRun.sRoot, "AGENTS.md" ))).toBe( false );
    expect( fs.existsSync( path.join( aRun.sRoot, "intent" ))).toBe( false );
    expect( fs.existsSync( path.join( aRun.sRoot, "guidance" ))).toBe( false );
    expect( aRun.fWriteFile ).not.toHaveBeenCalled();
    expect( aRun.fMkdir ).not.toHaveBeenCalled();
    expect( aRun.fSpawn ).not.toHaveBeenCalled();
  }
  finally{
    if( aRun ){ fs.rmSync( aRun.sRoot, { recursive: true, force: true }); }
    fs.rmSync( sPackageRoot, { recursive: true, force: true });
  }
});

// @proves s-7p4m2k
/* {#ut-86h2yd} */ test( "init refuses packaged default enumeration errors before creating directories", () => {
  const sPackageRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "package-bad-defaults-" ));
  fs.writeFileSync( path.join( sPackageRoot, "AGENTS.md" ), "# Package instructions\n" );
  fs.mkdirSync( path.join( sPackageRoot, "guidance" ), { recursive: true });
  fs.writeFileSync(
    path.join( sPackageRoot, "guidance", "concord-defaults" ), "not a directory\n"
  );
  let aRun;
  try{
    aRun = faRunInitForPackageRoot( sPackageRoot );
    expect( aRun.cExit ).toBe( 1 );
    expect( aRun.sErr ).toContain( "unable to read packaged default guidance" );
    expect( aRun.sErr ).toContain( "concord-defaults" );
    expect( fs.readFileSync( aRun.sConfigPath, "utf8" )).toBe( aRun.sConfigBefore );
    expect( fs.existsSync( path.join( aRun.sRoot, "AGENTS.md" ))).toBe( false );
    expect( fs.existsSync( path.join( aRun.sRoot, "intent" ))).toBe( false );
    expect( fs.existsSync( path.join( aRun.sRoot, "guidance" ))).toBe( false );
    expect( aRun.fWriteFile ).not.toHaveBeenCalled();
    expect( aRun.fMkdir ).not.toHaveBeenCalled();
    expect( aRun.fSpawn ).not.toHaveBeenCalled();
  }
  finally{
    if( aRun ){ fs.rmSync( aRun.sRoot, { recursive: true, force: true }); }
    fs.rmSync( sPackageRoot, { recursive: true, force: true });
  }
});

// @proves s-08fa10
/* {#ut-86h2xx} */ test( "init rejects a non-array directory setting before writing setup files", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "init-bad-guidance-type-" ));
  try{
    fWriteConcord( sRoot, { intent_directories: "intent" });
    const sConfigPath = path.join( sRoot, "concord.json" );
    const sConfigBefore = fs.readFileSync( sConfigPath, "utf8" );
    fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
    const fWriteFile = jest.fn(( ...vaArg ) => fs.writeFileSync( ...vaArg ));
    const fSpawn = jest.fn(() => ({ status: 0, stdout: "", stderr: "" }));
    let sErr = "";

    expect( fzInit( [], sRoot, () => {}, ( s ) => { sErr += s; }, {
      sPackageRoot: sDirRepo, listFiles: () => [],
      writeFileSync: fWriteFile, spawnSync: fSpawn
    })).toBe( 1 );

    expect( sErr ).toContain( "concord.json intent_directories must be an array" );
    expect( fs.readFileSync( sConfigPath, "utf8" )).toBe( sConfigBefore );
    expect( fs.existsSync( path.join( sRoot, "AGENTS.md" ))).toBe( false );
    expect( fWriteFile ).not.toHaveBeenCalled();
    expect( fSpawn ).not.toHaveBeenCalled();
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
