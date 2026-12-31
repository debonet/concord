"use strict";

const fs = require( "fs" );
const path = require( "path" );
const SpecCoverageReporter = require( "../scripts/spec-coverage-reporter.js" );
const { fsPathRecord, sFileSummary } = require(
  "../scripts/spec-coverage-collect.js"
);
const { fsPathWindow } = require( "../scripts/spec-coverage-window.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirRoot = fs.mkdtempSync(
  path.join( sDirRepo, "tmp", "spec-coverage-reporter-" )
);
const sDirRun = path.join( sDirRoot, "tmp", "spec-coverage", "run", "root" );
const sPathTest = path.join( sDirRoot, "test", "sample.test.js" );

beforeAll(() => {
  fs.mkdirSync( sDirRun, { recursive: true });
  fs.mkdirSync( path.dirname( sPathTest ), { recursive: true });
  fs.writeFileSync( fsPathWindow( sDirRun, sPathTest ), JSON.stringify({
    vaTest: [{
      sName: "records this call",
      nKey: 0,
      nSourceLine: 8,
      nSourceColumn: 3,
      avzRaised: {},
      vnLineFrame: [ 8 ]
    }]
  }));
});

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-mrpnyc
// @proves s-awzsyv
// @proves s-vt8d3r
/* {#ut-8k1yyj} */ test( "reporter persists per-test records and suite counts", () => {
  const reporter = new SpecCoverageReporter( {}, {
    sDirRun, sDirRoot, sSuite: "root"
  });
  reporter.onTestResult( {}, {
    testFilePath: sPathTest,
    coverage: {},
    perfStats: { runtime: 123.5 }
  });

  const aRecord = JSON.parse(fs.readFileSync(
    fsPathRecord( sDirRun, sPathTest ), "utf8"
  ));
  expect( aRecord ).toMatchObject({
    sSuite: "root",
    sPathTest: "test/sample.test.js",
    nElapsedMs: 123.5,
    bWindow: true,
    vaTest: [{
      sName: "records this call",
      nKey: 0,
      nSourceLine: 8,
      nSourceColumn: 3,
      bAttributionIncomplete: false,
      vnLineFrame: [ 8 ]
    }],
    aFile: {},
    vaUnmeasured: []
  });
  expect( fs.existsSync( fsPathWindow( sDirRun, sPathTest ))).toBe( false );
});

// @proves s-vc6f91
/* {#ut-px9v2s} */ test( "reporter preserves failed test names and messages in suite summary", () => {
  const reporter = new SpecCoverageReporter( {}, {
    sDirRun, sDirRoot, sSuite: "root"
  });
  reporter.onRunComplete( new Set(), {
    numPassedTests: 2,
    numFailedTests: 1,
    numPendingTests: 3,
    numTodoTests: 1,
    numRuntimeErrorTestSuites: 0,
    wasInterrupted: false,
    testResults: [{
      testFilePath: sPathTest,
      testResults: [{
        status: "failed", fullName: "failed assertion",
        failureMessages: [ "expected true, received false" ]
      }]
    }]
  });
  expect( JSON.parse(fs.readFileSync(
    path.join( sDirRun, sFileSummary ), "utf8"
  ))).toEqual({
    cPassed: 2,
    cFailed: 1,
    cSkipped: 4,
    cSuiteRuntimeError: 0,
    bInterrupted: false,
    vsPathSuiteError: [],
    vsSuiteError: [],
    vsTestFailed: [ "failed assertion" ],
    vaTestFailure: [{
      sPathTest,
      sName: "failed assertion",
      vsMessage: [ "expected true, received false" ]
    }]
  });
});
