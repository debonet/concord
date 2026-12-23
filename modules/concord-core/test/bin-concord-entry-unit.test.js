"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBin = path.join( __dirname, "../bin/concord" );

// @proves s-c744tt
// @proves s-bnd004
// @proves s-bnd078
/* {#ut-9x8zjd} */ test( "bin/concord is executable and forwards its invocation and streams", () => {
  expect( fs.statSync( sBin ).mode & 0o111 ).not.toBe( 0 );
  expect( fs.readFileSync( sBin, "utf8" ).split( "\n" )[ 0 ])
    .toBe( "#!/usr/bin/env node" );
  const vsArg = [ "query", "--hash", "s-abc123" ];
  const vsStdout = [], vsStderr = [];
  const aProcess = {
    argv: [ process.execPath, sBin, ...vsArg ],
    cwd: () => "/project/root",
    stdout: { write: ( s ) => vsStdout.push( s ) },
    stderr: { write: ( s ) => vsStderr.push( s ) },
    exitCode: 0
  };
  let aForwarded = null;
  let nTimingCalls = 0;
  let sTimedCommand = "";
  const fnTimedInvocation = ( sCommand, fRun ) => {
    nTimingCalls++;
    sTimedCommand = sCommand;
    return fRun();
  };
  const fzMain = ( ...vaArg ) => {
    aForwarded = vaArg;
    vaArg[ 2 ]( "stdout line\n" );
    vaArg[ 3 ]( "stderr line\n" );
    return 23;
  };

  vm.runInNewContext( fs.readFileSync( sBin, "utf8" ), {
    require: ( sRequest ) => {
      if( sRequest === "../scripts/concord.js" ){
        return { fzMain };
      }
      if( sRequest === "../scripts/command-timing.js" ){
        return { fnTimedInvocation };
      }
      throw new Error( `Unexpected module request ${sRequest}` );
    },
    process: aProcess
  }, { filename: sBin });

  expect( aForwarded.slice( 0, 2 )).toEqual([ vsArg, "/project/root" ]);
  expect( aForwarded ).toHaveLength( 4 );
  expect( vsStdout ).toEqual([ "stdout line\n" ]);
  expect( vsStderr ).toEqual([ "stderr line\n" ]);
  expect( aProcess.exitCode ).toBe( 23 );
  expect( nTimingCalls ).toBe( 1 );
  expect( sTimedCommand ).toBe( "query" );
});

// @spec modules/concord-core/specs/concord-core/command-architecture.md
// @proves s-is13sj
// @proves s-cql1ka
// @proves s-x7yalr
// @proves s-490nm3
// @proves s-bnd078
// @proves s-490nm3
/* {#ut-6y202d} */ test( "the executable writes one elapsed-time report to stderr", () => {
  const aRun = require( "child_process" ).spawnSync(
    process.execPath, [ sBin, "--help" ], { encoding: "utf8" }
  );
  expect( aRun.status ).toBe( 0 );
  expect( aRun.stdout ).toMatch( /^usage: concord <utility>/ );
  expect( aRun.stderr.match( /Concord elapsed \[help\]:/g )).toHaveLength( 1 );
  expect( aRun.stderr ).toMatch( /\(\d+ ms\)\n$/ );
});
