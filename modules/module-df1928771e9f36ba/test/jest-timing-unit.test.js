"use strict";

const assert = require( "node:assert/strict" );
const path = require( "node:path" );
const JestTimingReporter = require( "../scripts/jest-timing-reporter.js" );
const {
  fasJestArgs, fnJestExitCode, fzRunJest
} = require( "../scripts/run-jest.js" );
const aPackage = require( "../../../package.json" );

// @proves s-n5x9d1
// @proves s-w8xj3a
/* {#ut-rjzek4} */ test( "the project scripts route full and targeted Jest runs through the timing wrapper", () => {
  assert.equal( aPackage.scripts.test,
    "node modules/module-df1928771e9f36ba/scripts/run-jest.js" );
  assert.equal( aPackage.scripts[ "test:website" ],
    "node modules/module-df1928771e9f36ba/scripts/run-jest.js --runInBand test/website.test.js" );
  const sReporter = path.resolve(
    "modules/module-df1928771e9f36ba/scripts/jest-timing-reporter.js"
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
