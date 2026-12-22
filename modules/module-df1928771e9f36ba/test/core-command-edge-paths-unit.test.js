"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fnTimedInvocation } = require( "../project-index/scripts/command-timing.js" );
const {
  faDefaultGuidanceUpdate, fzMain: fzInit
} = require( "../scripts/concord-init.js" );
const { fzMain: fzMigrate } = require( "../scripts/concord-migrate.js" );
const { fzRunJest } = require( "../scripts/run-jest.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @spec modules/module-df1928771e9f36ba/specs/concord-core/build.md
// @proves s-br6k1n
/* {#ut-86h2za} */ test( "bin/test forwards successful command output to stdout", () => {
  const sTemp = fs.mkdtempSync( path.join( sDirRepo, "tmp", "bin-test-output-" ));
  const sIncrementalModule = path.join(
    __dirname, "../scripts/incremental-test-command.js"
  );
  const sPreload = path.join( sTemp, "preload.js" );
  const sBinTest = path.join( __dirname, "../bin/test" );
  fs.writeFileSync( sPreload, `
const sModulePath = ${JSON.stringify( sIncrementalModule )};
require.cache[ sModulePath ] = {
  id: sModulePath, filename: sModulePath, loaded: true,
  exports: { fzMain: ( vsArg, sDirRoot, fWrite, fWriteErr ) => {
    if( vsArg[ 0 ] !== "--help" || sDirRoot !== ${JSON.stringify( sDirRepo )} ){
      fWriteErr( "unexpected test invocation\\n" );
      return 2;
    }
    fWrite( "usage: concord test --changed <tag-or-file> [<tag-or-file> ...]\\n" );
    return 0;
  }}
};
` );
  try{
    const aResult = spawnSync( process.execPath,
      [ "--require", sPreload, sBinTest, "--help" ], {
        cwd: sDirRepo, encoding: "utf8"
      });
    expect( aResult.error ).toBeUndefined();
    expect( aResult.status ).toBe( 0 );
    expect( aResult.stdout ).toBe(
      "usage: concord test --changed <tag-or-file> [<tag-or-file> ...]\n"
    );
    expect( aResult.stderr ).toBe( "" );
  }
  finally{
    fs.rmSync( sTemp, { recursive: true, force: true });
  }
});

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

// @spec specs/command-architecture.md
// @proves s-cql1ka
// @proves s-x7yalr
// @proves s-490nm3
/* {#ut-86h2xz} */ test( "timed invocations default to one stderr report", () => {
  const fWrite = jest.spyOn( process.stderr, "write" ).mockImplementation(() => true );
  try{
    expect( fnTimedInvocation( "default-writer", () => 7 )).toBe( 7 );
    expect( fWrite ).toHaveBeenCalledTimes( 1 );
    expect( fWrite.mock.calls[ 0 ][ 0 ]).toMatch(
      /^Concord elapsed \[default-writer\]: .* \(\d+ ms\)\n$/
    );
  }
  finally{
    fWrite.mockRestore();
  }
});

// @spec specs/concord-process.md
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

// @spec modules/module-df1928771e9f36ba/project-index/specs/concord-core/concord-process.md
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

// @spec modules/module-df1928771e9f36ba/project-index/specs/concord-core/concord-process.md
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

// @spec specs/concord-process.md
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

// @spec specs/concord-process.md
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

// @spec specs/command-architecture.md
// @proves s-n5x9d1
// @proves s-qitads
// @proves s-5e00cr
/* {#ut-86h2xw} */ test( "Jest launch exceptions preserve failure and still report wall time", () => {
  let sErr = "";
  let nAt = 0;
  const cExit = fzRunJest([], {
    sPathJest: "/fixture/jest.js",
    sPathReporter: "/fixture/reporter.js",
    fnNow: () => [ 10, 70 ][ nAt++ ],
    spawnSync: () => { throw new Error( "spawn interrupted" ); },
    fWriteErr: ( s ) => { sErr += s; }
  });
  expect( cExit ).toBe( 1 );
  expect( sErr ).toContain( "Jest could not start: spawn interrupted" );
  expect( sErr ).toContain( "Test command wall time: 0.060s (60 ms); exit 1" );
});

// @spec modules/module-df1928771e9f36ba/specs/specification-immutability.md
// @proves s-mig022
/* {#ut-86h2xv} */ test( "hash stripping refuses a context error before changing files", () => {
  const fStrip = jest.fn();
  let sErr = "";
  expect( fzMigrate([ "--strip-motive-hashes" ], "/fixture", () => {},
    ( s ) => { sErr += s; }, {
      faContextModel: () => ({ sProblem: "project context is invalid" }),
      faStripMotiveHashes: fStrip
    })).toBe( 1 );
  expect( fStrip ).not.toHaveBeenCalled();
  expect( sErr ).toContain( "concord migrate: project context is invalid" );
});

// @spec modules/module-df1928771e9f36ba/specs/specification-immutability.md
// @proves s-mig022
/* {#ut-86h2yv} */ test( "hash stripping writes a missing integrity baseline before migration", () => {
  const vaCall = [];
  const aBefore = {
    sProblem: null, vaViolation: [], aLedger: null,
    aNext: { version: 2, statements: {} }
  };
  expect( fzMigrate([ "--strip-motive-hashes" ], "/fixture", () => {}, () => {}, {
    faContextModel: () => ({ sProblem: null, aModel: { vaMarker: [] } }),
    faSpecificationIntegrity: () => aBefore,
    fzWriteSpecificationIntegrity: ( _sRoot, aResult ) => {
      vaCall.push([ "baseline", aResult ]);
    },
    faStripMotiveHashes: () => {
      vaCall.push([ "strip" ]);
      return { cFiles: 0, cReferences: 0 };
    }
  })).toBe( 0 );
  expect( vaCall ).toEqual([[ "baseline", aBefore ], [ "strip" ]]);
});

// @spec modules/module-df1928771e9f36ba/specs/specification-immutability.md
// @proves s-mig022
/* {#ut-86h2yw} */ test( "hash stripping reports when its rewritten project cannot be parsed", () => {
  let cContext = 0;
  let sErr = "";
  const fIntegrity = jest.fn(() => ({
    sProblem: null, vaViolation: [], aLedger: {}, aNext: {}
  }));
  expect( fzMigrate([ "--strip-motive-hashes" ], "/fixture", () => {},
    ( s ) => { sErr += s; }, {
      faContextModel: () => ++cContext === 1
        ? { sProblem: null, aModel: { vaMarker: [] }}
        : { sProblem: "rewritten project is invalid" },
      faSpecificationIntegrity: fIntegrity,
      faStripMotiveHashes: () => ({ cFiles: 1, cReferences: 1 })
    })).toBe( 1 );
  expect( fIntegrity ).toHaveBeenCalledTimes( 1 );
  expect( sErr ).toContain( "concord migrate: rewritten project is invalid" );
});

// @spec modules/module-df1928771e9f36ba/specs/specification-immutability.md
// @proves s-mig022
/* {#ut-86h2yx} */ test( "hash stripping reports a failed integrity post-check", () => {
  let cIntegrity = 0;
  let sErr = "";
  const aLedger = { version: 2, statements: {} };
  expect( fzMigrate([ "--strip-motive-hashes" ], "/fixture", () => {},
    ( s ) => { sErr += s; }, {
      faContextModel: () => ({ sProblem: null, aModel: { vaMarker: [], aRootRefs: {} }}),
      faSpecificationIntegrity: () => ++cIntegrity === 1
        ? { sProblem: null, vaViolation: [], aLedger, aNext: aLedger }
        : cIntegrity === 2
          ? { fsHash: () => "hash" }
          : { sProblem: null, vaViolation: [{ sProblem: "baseline changed" }] },
      fzWriteSpecificationIntegrity: () => {},
      faStripMotiveHashes: () => ({ cFiles: 1, cReferences: 1 })
    })).toBe( 1 );
  expect( cIntegrity ).toBe( 3 );
  expect( sErr ).toContain( "concord migrate: baseline changed" );
});

// @spec specs/concord-process.md
// @proves s-h8q2vp
/* {#ut-86h2xu} */ test( "migrate help prints the supported operations without project access", () => {
  let sOut = "";
  let sErr = "";
  expect( fzMigrate([ "--help" ], "/missing", ( s ) => { sOut += s; },
    ( s ) => { sErr += s; })).toBe( 0 );
  expect( sOut ).toBe( "usage: concord migrate [--split-parts | --strip-motive-hashes]\n" );
  expect( sErr ).toBe( "" );
});

// @spec specs/concord-process.md
// @proves s-2fs4an
/* {#it-86h2yb} */ test( "split-parts reports the missing project settings without writing files", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "migrate-no-config-" ));
  let sErr = "";
  try{
    expect( fzMigrate([ "--split-parts" ], sRoot, () => {},
      ( s ) => { sErr += s; })).toBe( 2 );
    expect( sErr ).toContain( "concord.json" );
    expect( fs.readdirSync( sRoot )).toEqual([]);
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
