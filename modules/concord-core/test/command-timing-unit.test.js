// @spec modules/concord-core/specs/concord-core/command-architecture.md

"use strict";

const assert = require( "node:assert/strict" );
const { spawnSync } = require( "node:child_process" );
const path = require( "node:path" );
const {
  fsDuration, fnTimedInvocation, fRunPhase
} = require( "../scripts/command-timing.js" );

const sRoot = path.resolve( __dirname, "../../.." );

// @proves s-bnd078
/* {#it-d8iksk} */ test( "the public master command reports success and usage failures on stderr", () => {
  const sPath = path.join( sRoot, "bin/concord" );
  const aHelp = spawnSync( process.execPath, [ sPath, "--help" ], {
    cwd: sRoot, encoding: "utf8"
  });
  assert.equal( aHelp.status, 0 );
  assert.match( aHelp.stdout, /^usage: concord <utility>/ );
  assert.match( aHelp.stderr,
    /^Concord elapsed \[help\]: (?:(?:\d+h \d{2}m |\d+m ))?\d+\.\d{3}s \(\d+ ms\)\n$/ );

  const aUnknown = spawnSync( process.execPath, [ sPath, "missing" ], {
    cwd: sRoot, encoding: "utf8"
  });
  assert.equal( aUnknown.status, 2 );
  assert.match( aUnknown.stdout, /^$/ );
  assert.match( aUnknown.stderr, /usage: concord <utility>/ );
  assert.match( aUnknown.stderr, /Concord elapsed \[missing\]:/ );
});


// @proves s-is13sj
// @proves s-cql1ka
// @proves s-x7yalr
// @proves s-bnd077
/* {#ut-9fp5tp} */ test( "Concord durations use readable units with exact integer milliseconds", () => {
  assert.equal( fsDuration( 1234.4 ), "1.234s (1234 ms)" );
  assert.equal( fsDuration( 65003 ), "1m 05.003s (65003 ms)" );
  assert.equal( fsDuration( 3723004 ), "1h 02m 03.004s (3723004 ms)" );
});

// @proves s-cql1ka
// @proves s-is13sj
// @proves s-x7yalr
// @proves s-490nm3
// @proves s-bnd080
// @proves s-bnd077
/* {#ut-6i3enp} */ test( "a successful timed command writes one stderr report and preserves JSON stdout", () => {
  let sStdout = "";
  let sStderr = "";
  let nAt = 0;
  const xResult = fnTimedInvocation( "query", () => {
    sStdout += '{"ok":true}\n';
    return 0;
  }, ( s ) => { sStderr += s; }, () => [ 100, 223.456 ][ nAt++ ] );

  assert.equal( xResult, 0 );
  assert.equal( sStdout, '{"ok":true}\n' );
  assert.equal( sStderr, "Concord elapsed [query]: 0.123s (123 ms)\n" );
});

// @proves s-cql1ka
// @proves s-is13sj
// @proves s-x7yalr
// @proves s-490nm3
// @proves s-bnd080
// @proves s-bnd077
/* {#ut-8okj1w} */ test( "a failed command and an early return each report elapsed time once", () => {
  for( const [ sCommand, nExit ] of [[ "validate", 1 ], [ "help", 0 ], [ "missing", 2 ]] ){
    let sStderr = "";
    let nAt = 0;
    const xResult = fnTimedInvocation( sCommand, () => nExit,
      ( s ) => { sStderr += s; }, () => [ 2, 7 ][ nAt++ ] );
    assert.equal( xResult, nExit );
    assert.equal( sStderr,
      `Concord elapsed [${sCommand}]: 0.005s (5 ms)\n` );
    assert.equal( sStderr.match( /Concord elapsed/g ).length, 1 );
  }
});

// @proves s-cql1ka
// @proves s-bnd080
// @proves s-bnd077
/* {#ut-o8mqhs} */ test( "an exception still reports elapsed time before it propagates", () => {
  let sStderr = "";
  let nAt = 0;
  assert.throws(() => fnTimedInvocation( "query", () => {
    throw new Error( "query failed" );
  }, ( s ) => { sStderr += s; }, () => [ 10, 20 ][ nAt++ ] ), /query failed/ );
  assert.equal( sStderr, "Concord elapsed [query]: 0.010s (10 ms)\n" );
});

// @proves s-bnd076
// @proves s-bnd002
// @proves s-1wdy1l
// @proves s-xcy77w
// @proves s-n7ivv6
/* {#ut-2x38l2} */ test( "phase timing emits each phase once with accumulated elapsed duration", () => {
  const sTimingPath = require.resolve( "../scripts/command-timing.js" );
  const sEntry = "/fixture/concord-command.js";
  const sCode = `
    process.argv[1] = ${JSON.stringify( sEntry )};
    const { fRunPhase } = require(${JSON.stringify( sTimingPath )});
    fRunPhase( "configuration and cache setup", () => {
      process.stderr.write( "phase body\\n" );
      return 0;
    });
    fRunPhase( "source discovery and parsing", () => 1 );
    fRunPhase( "relationship indexing", () => 2 );
  `;
  const aRun = spawnSync( process.execPath, [ "-e", sCode ], {
    cwd: sRoot,
    encoding: "utf8",
    env: {
      ...process.env,
      CONCORD_TIMING_COMMAND: "fixture",
      CONCORD_TIMING_ENTRY: sEntry
    }
  });
  assert.equal( aRun.status, 0, aRun.stderr );
  assert.ok( aRun.stderr.indexOf( "configuration and cache setup starting" )
    < aRun.stderr.indexOf( "phase body" ));
  assert.match( aRun.stderr,
    /Concord phase \[fixture\]: configuration and cache setup starting/ );
  assert.match( aRun.stderr,
    /Concord phase \[fixture\]: source discovery and parsing .*\(\d+ ms\)/ );
  assert.match( aRun.stderr,
    /Concord phase \[fixture\]: relationship indexing .*\(\d+ ms\)/ );
  assert.match( aRun.stderr,
    /Concord phase \[fixture\]: configuration and cache setup .*\(\d+ ms\)/ );
});
