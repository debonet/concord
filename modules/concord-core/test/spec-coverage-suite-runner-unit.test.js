"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { SuiteRunner, fsRunnerFingerprint } = require(
  "../scripts/spec-coverage-measure.js"
);
const { fsPathRecord } = require( "../scripts/spec-coverage-collect.js" );


const sDirRoot = path.join(
  __dirname, "..", "tmp", "spec-coverage-suite-runner-unit-" + process.pid
);
const sDirSuite = path.join( sDirRoot, "suite" );
const sDirRun = path.join( sDirRoot, "tmp", "run", "probe" );

beforeAll(() => {
  fs.mkdirSync( path.join( sDirSuite, "test" ), { recursive: true });
  fs.mkdirSync( sDirRun, { recursive: true });
  fs.writeFileSync( path.join( sDirSuite, "package.json" ), JSON.stringify({
    name: "coverage-suite-runner-unit",
    jest: { roots: [ "<rootDir>/test" ] }
  }));
  fs.writeFileSync( path.join( sDirSuite, "test", "probe.test.js" ), [
    "test( \"coverage record has its test callsite\", () => {",
    "  expect( 2 + 2 ).toBe( 4 );",
    "});",
    ""
  ].join( "\n" ));
});

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

jest.setTimeout( 120000 );

// @proves s-pyrun6
/* {#ut-pyfp01} */ test( "pytest-only fingerprinting does not resolve Jest", () => {
  const sModule = require.resolve( "../scripts/spec-coverage-measure.js" );
  const sSource = `const { fsRunnerFingerprint } = require(${JSON.stringify( sModule )});
    fsRunnerFingerprint({ vaRun: [{ sName: "python", sRunner: "pytest" }] });`;
  const aRun = spawnSync( process.execPath, [ "-e", sSource ], {
    cwd: "/", encoding: "utf8"
  });
  expect( aRun.status ).toBe( 0 );
});

// @proves s-pyrun4
/* {#ut-pyjest} */ test( "pytest dispatch does not load Jest runner modules", () => {
  jest.isolateModules(() => {
    jest.doMock( "../scripts/spec-coverage-jest-runner.js", () => {
      throw new Error( "Jest runner must not load for pytest" );
    });
    const { faRunSuite } = require( "../scripts/spec-coverage-suite-dispatch.js" );
    const faRunPytest = jest.fn(() => ({ xStatus: 0 }));
    const aResult = faRunSuite({
      aSuite: { sSuite: "python", sRunner: "pytest" }, sDirRoot, sDirRun,
      faRunPytest
    });
    jest.dontMock( "../scripts/spec-coverage-jest-runner.js" );
    expect( aResult.xStatus ).toBe( 0 );
    expect( faRunPytest ).toHaveBeenCalledTimes( 1 );
  });
});

// @proves s-qx8v2u
// @proves s-pyrun4
/* {#ut-tqnbqv} */ test( "SuiteRunner passes Python source and explicit test paths to pytest coverage", () => {
  jest.isolateModules(() => {
    const faRunPytestSuite = jest.fn(() => ({ xStatus: 0, aSummary: { cPassed: 1 } }));
    jest.doMock( "../scripts/spec-coverage-jest-runner.js", () => {
      throw new Error( "Jest runner must not load for pytest" );
    });
    jest.doMock( "../scripts/spec-coverage-pytest-runner.js", () => ({ faRunPytestSuite }));
    const { SuiteRunner: LocalSuiteRunner } = require( "../scripts/spec-coverage-measure.js" );
    const aRunner = Object.assign( Object.create( LocalSuiteRunner.prototype ), {
      sDirRoot, fxSpawnSync: jest.fn()
    });
    const aSuite = { sSuite: "python", sDirRel: "test", sRunner: "pytest" };
    const aResult = aRunner.faRunPytest( aSuite, sDirRun, [ "test/sample.py" ]);
    jest.dontMock( "../scripts/spec-coverage-jest-runner.js" );
    expect( aResult.xStatus ).toBe( 0 );
    expect( faRunPytestSuite ).toHaveBeenCalledWith(expect.objectContaining({
      aSuite, sDirRoot, sDirRun,
      vsTestFile: [ "test/sample.py" ], vsDirSource: [], vsPathTest: []
    }));
  });
});

// @proves s-yu6zbr
/* {#ut-664xvs} */ test.each([
  [ "dirty", " M file\n", true ],
  [ "clean", "\n", false ]
])( "ftGit records a %s working tree", ( _sState, sStatusOutput, bDirty ) => {
  const vaCall = [];
  const fRunner = ( fxSpawnSync ) => Object.assign(
    Object.create( SuiteRunner.prototype ), { sDirRoot, fxSpawnSync }
  );
  const runner = fRunner(( sCommand, vsArg, aOptions ) => {
    vaCall.push({ sCommand, vsArg, aOptions });
    return { stdout: vsArg[ 0 ] === "rev-parse" ? "abc123\n" : sStatusOutput };
  });

  expect( runner.ftGit()).toEqual({ sRevision: "abc123", bDirty });
  expect( vaCall.map(( aCall ) => [ aCall.sCommand, aCall.vsArg ])).toEqual([
    [ "git", [ "rev-parse", "HEAD" ]],
    [ "git", [ "status", "--porcelain" ]]
  ]);
  expect( vaCall.every(( aCall ) => aCall.aOptions.cwd === sDirRoot )).toBe( true );
});

// @proves s-mrpnyc
/* {#ut-1m7xoz} */ test( "SuiteRunner starts a real Jest child and leaves a per-test coverage record", () => {
  const vsError = [];
  const aRun = new SuiteRunner( sDirRoot, ( s ) => vsError.push( s )).faRunSuite(
    { sSuite: "probe", sDirRel: "suite" }, sDirRun
  );

  expect( aRun.xStatus ).toBe( 0 );
  expect( aRun.aSummary ).toMatchObject({
    cPassed: 1,
    cFailed: 0,
    cSkipped: 0,
    cSuiteRuntimeError: 0,
    vsPathSuiteError: []
  });
  expect( vsError ).toEqual([]);

  const aRecord = JSON.parse( fs.readFileSync(
    fsPathRecord( sDirRun, path.join( sDirSuite, "test", "probe.test.js" )),
    "utf8"
  ));
  expect( aRecord.sPathTest ).toBe( "suite/test/probe.test.js" );
  expect( aRecord.vaTest ).toHaveLength( 1 );
  expect( aRecord.vaTest[ 0 ]).toMatchObject({
    sName: "coverage record has its test callsite"
  });

  const aSelected = new SuiteRunner( sDirRoot, () => {} ).faRunSuite(
    { sSuite: "probe", sDirRel: "suite" }, sDirRun,
    [ "suite/test/probe.test.js" ]
  );
  expect( aSelected.aSummary ).toMatchObject({ cPassed: 1, cFailed: 0 });
});

// @proves s-9prjr2
// @proves s-vc6f91
/* {#ut-vcsj47} */ test( "a failed Jest run reports both stdout and stderr details", () => {
  fs.writeFileSync( path.join( sDirRun, "summary.json" ), JSON.stringify({
    cSuiteRuntimeError: 0,
    vaTestFailure: [{
      sPathTest: "suite/test/failing.test.js",
      sName: "fails with details",
      vsMessage: [ "expected true, received false" ]
    }]
  }));
  const fSpawnSync = jest.fn(() => ({
    status: 1,
    stdout: "Jest assertion failure detail",
    stderr: "Jest runner warning"
  }));
  const vsError = [];
  let aResult;
  jest.isolateModules(() => {
    jest.doMock( "child_process", () => ({ spawnSync: fSpawnSync }));
    const { faRunJestSuite } = require(
      "../scripts/spec-coverage-jest-runner.js"
    );
    aResult = faRunJestSuite({
      aSuite: { sSuite: "probe", sDirRel: "suite" },
      sDirRoot, sDirRun,
      fWriteErr: ( s ) => vsError.push( s ),
      faConfigRead: () => ({ testEnvironment: "node" }),
      sPathSetup: "setup.js",
      sPathReporter: "reporter.js",
      sPathTransform: "transform.js",
      sPathEnvironment: "environment.js"
    });
    jest.dontMock( "child_process" );
  });

  expect( aResult.xStatus ).toBe( 1 );
  expect( vsError.join( "" )).toContain( "Jest assertion failure detail" );
  expect( vsError.join( "" )).toContain( "Jest runner warning" );
  expect( vsError.join( "" )).toContain( "fails with details" );
  expect( vsError.join( "" )).toContain( "expected true, received false" );
});
