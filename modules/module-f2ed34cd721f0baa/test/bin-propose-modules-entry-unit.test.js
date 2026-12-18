"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBin = path.join( __dirname, "../bin/propose-modules" );

// @proves s-4284d5
/* {#ut-1qua5w} */ test( "bin/propose-modules is executable and forwards its invocation and streams", () => {
  expect( fs.statSync( sBin ).mode & 0o111 ).not.toBe( 0 );
  expect( fs.readFileSync( sBin, "utf8" ).split( "\n" )[ 0 ])
    .toBe( "#!/usr/bin/env node" );
  const vsArg = [ "--prompt" ];
  const vsStdout = [], vsStderr = [];
  const aProcess = {
    argv: [ process.execPath, sBin, ...vsArg ],
    cwd: () => "/project/root",
    stdout: { write: ( s ) => vsStdout.push( s ) },
    stderr: { write: ( s ) => vsStderr.push( s ) },
    exitCode: 0
  };
  let aForwarded = null;
  const fzMain = ( ...vaArg ) => {
    aForwarded = vaArg;
    vaArg[ 2 ]( "prompt output\n" );
    vaArg[ 3 ]( "diagnostic output\n" );
    return 23;
  };

  vm.runInNewContext( fs.readFileSync( sBin, "utf8" ), {
    require: ( sRequest ) => {
      expect( sRequest ).toBe( "../scripts/propose-modules.js" );
      return { fzMain };
    },
    process: aProcess
  }, { filename: sBin });

  expect( aForwarded.slice( 0, 2 )).toEqual([ vsArg, "/project/root" ]);
  expect( aForwarded ).toHaveLength( 4 );
  expect( vsStdout ).toEqual([ "prompt output\n" ]);
  expect( vsStderr ).toEqual([ "diagnostic output\n" ]);
  expect( aProcess.exitCode ).toBe( 23 );
});
