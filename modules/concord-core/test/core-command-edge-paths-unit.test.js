"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fzMain: fzMigrate } = require( "../scripts/concord-migrate.js" );
const { fzRunJest } = require( "../scripts/run-jest.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @spec modules/concord-core/specs/concord-core/build.md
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

// @spec modules/concord-core/specs/specification-immutability.md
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

// @spec modules/concord-core/specs/specification-immutability.md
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

// @spec modules/concord-core/specs/specification-immutability.md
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

// @spec modules/concord-core/specs/specification-immutability.md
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
  expect( sOut ).toBe( "usage: concord migrate [--split-parts | --strip-motive-hashes | module-directories [--apply]]\n" );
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
