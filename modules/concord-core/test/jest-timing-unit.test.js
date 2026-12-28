"use strict";

const assert = require( "node:assert/strict" );
const path = require( "node:path" );
const { spawnSync } = require( "node:child_process" );
const JestTimingReporter = require( "../scripts/jest-timing-reporter.js" );
const {
  fasJestArgs, fnJestExitCode, fzRunJest
} = require( "../scripts/run-jest.js" );
const aPackage = require( "../../../package.json" );

// @proves s-n5x9d1
// @proves s-w8xj3a
/* {#ut-rjzek4} */ test( "the project scripts route full and targeted Jest runs through the timing wrapper", () => {
  assert.equal( aPackage.scripts.test, "bin/concord test" );
  assert.equal( aPackage.scripts[ "test:full" ], "bin/concord test --full" );
  assert.equal( aPackage.scripts[ "test:website" ],
    "node modules/concord-core/scripts/run-jest.js --runInBand test/website.test.js" );
  const sReporter = path.resolve(
    "modules/concord-core/scripts/jest-timing-reporter.js"
  );
  const vaArgs = fasJestArgs([ "--runInBand", "test/website.test.js" ], sReporter );
  assert.deepEqual( vaArgs.slice( 0, 2 ), [ "--runInBand", "test/website.test.js" ] );
  assert( vaArgs.includes( sReporter ));
  const vaCustom = fasJestArgs([
    "--reporters", "json", "--json", "test/a.test.js"
  ], sReporter );
  assert( vaCustom.includes( "json" ));
  assert( vaCustom.includes( sReporter ));
  assert( vaCustom.includes( "--json" ));
  const vaEquals = fasJestArgs([
    "--reporters=json", "test/a.test.js"
  ], sReporter );
  assert.deepEqual( vaEquals.slice( 0, 2 ), [ "test/a.test.js", "--reporters" ] );
  assert.deepEqual( vaEquals.slice( 2 ), [ "json", "--reporters", sReporter ] );
});

// @proves s-n5x9d1
/* {#ut-9c7m2t} */ test( "the run-jest CLI forwards its exit code and emits wall time", () => {
  const sPathRunner = path.resolve(
    "modules/concord-core/scripts/run-jest.js"
  );
  const aRun = spawnSync( process.execPath, [ sPathRunner, "--help" ], {
    cwd: path.resolve( "." ), encoding: "utf8"
  });
  assert.equal( aRun.status, 0, aRun.stderr );
  assert.match( aRun.stdout, /Usage: jest/ );
  assert.match( aRun.stderr,
    /Test command wall time: .*; exit 0\n/
  );
});

// @proves s-n5x9d1
// @proves s-5e00cr
/* {#ut-3jj21k} */ test( "Jest startup errors and nonzero results preserve failure status and report wall time", () => {
  assert.equal( fnJestExitCode({ status: 7 }), 7 );
  assert.equal( fnJestExitCode({ status: null, signal: "SIGTERM" }), 143 );
  assert.equal( fnJestExitCode({ error: new Error( "spawn failed" ) }), 1 );
});

// @proves s-qitads
// @proves s-n5x9d1
// @proves s-5e00cr
/* {#ut-xlvrzy} */ test( "the Jest wrapper reports elapsed time when startup fails", () => {
  let sStderr = "";
  let nAt = 0;
  const nFailedRun = fzRunJest([ "--runInBand" ], {
    sPathJest: "/fixture/jest.js",
    sPathReporter: "/fixture/reporter.js",
    fnNow: () => [ 100, 440 ][ nAt++ ],
    spawnSync: ( _sNode, vaArg, aOptions ) => {
      assert( vaArg.includes( "--runInBand" ));
      assert.equal( aOptions.stdio, "inherit" );
      return { status: 7 };
    },
    fWriteErr: ( s ) => { sStderr += s; }
  });
  assert.equal( nFailedRun, 7 );
  assert.match( sStderr, /Test command wall time: 0\.340s \(340 ms\); exit 7/ );

  sStderr = "";
  nAt = 0;
  const nFailedStart = fzRunJest([], {
    sPathJest: "/missing/jest.js",
    sPathReporter: "/fixture/reporter.js",
    fnNow: () => [ 1, 9 ][ nAt++ ],
    spawnSync: () => ({ error: new Error( "missing executable" ) }),
    fWriteErr: ( s ) => { sStderr += s; }
  });
  assert.equal( nFailedStart, 1 );
  assert.match( sStderr, /Jest could not start: missing executable/ );
  assert.match( sStderr, /Test command wall time: 0\.008s \(8 ms\); exit 1/ );
});

// @proves s-6bmxne
// @proves s-pusubv
// @proves s-w8xj3a
/* {#ut-g3q3cd} */ test( "Jest reports summed per-suite duration separately from overlapping parallel wall time", () => {
  let sStderr = "";
  const aReporter = new JestTimingReporter({
    fWriteErr: ( s ) => { sStderr += s; }
  });
  aReporter.onRunComplete( [], { testResults: [
    { testFilePath: "test/one.test.js", perfStats: { runtime: 5600 } },
    { testFilePath: "test/two.test.js", perfStats: { runtime: 4700 } }
  ]});
  assert.match( sStderr, /Jest suite \[test\/one\.test\.js\]: 5\.600s/ );
  assert.match( sStderr, /Jest suite \[test\/two\.test\.js\]: 4\.700s/ );
  assert.match( sStderr, /Jest suite duration sum: 10\.300s \(10300 ms\)/ );
  assert.match( sStderr, /can overlap when Jest runs suites in parallel/ );
  assert.equal( sStderr.match( /Jest suite duration sum/g ).length, 1 );
});

// @proves s-w8xj3a
/* {#ut-2mu0fv} */ test( "the suite-duration reporter stays quiet when Jest has no suite timing", () => {
  let sStderr = "";
  new JestTimingReporter({ fWriteErr: ( s ) => { sStderr += s; }} )
    .onRunComplete( [], { testResults: [] });
  assert.equal( sStderr, "" );
});

// @proves s-w8xj3a
/* {#ut-9c7m2q} */ test( "the suite-duration reporter defaults to stderr", () => {
  const fWrite = jest.spyOn( process.stderr, "write" ).mockImplementation(() => true );
  try{
    new JestTimingReporter().onRunComplete( [], { testResults: [
      { testFilePath: "test/default-writer.test.js", perfStats: { runtime: 23 }}
    ]});
    expect( fWrite ).toHaveBeenCalledTimes( 2 );
    expect( fWrite.mock.calls[ 0 ][ 0 ]).toContain(
      "Jest suite [test/default-writer.test.js]: 0.023s"
    );
    expect( fWrite.mock.calls[ 1 ][ 0 ]).toContain( "Jest suite duration sum" );
  }
  finally{
    fWrite.mockRestore();
  }
});
