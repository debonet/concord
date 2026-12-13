"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBin = path.join( __dirname, "..", "bin", "concord-init" );

// @proves s-ualukl
/* {#ut-uf58kp} */ test( "concord-init invokes its command without arguments at the project root", () => {
  expect( fs.statSync( sBin ).mode & 0o111 ).not.toBe( 0 );
  expect( fs.readFileSync( sBin, "utf8" ).split( "\n" )[ 0 ])
    .toBe( "#!/usr/bin/env node" );

  const vsArg = [];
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
    vaArg[ 2 ]( "initialized\n" );
    return 0;
  };

  vm.runInNewContext( fs.readFileSync( sBin, "utf8" ), {
    require: ( sRequest ) => {
      expect( sRequest ).toBe( "../scripts/concord-init.js" );
      return { fzMain };
    },
    process: aProcess
  }, { filename: sBin });

  expect( aForwarded.slice( 0, 2 )).toEqual([ vsArg, "/project/root" ]);
  expect( aForwarded ).toHaveLength( 4 );
  expect( vsStdout ).toEqual([ "initialized\n" ]);
  expect( vsStderr ).toEqual( [] );
  expect( aProcess.exitCode ).toBe( 0 );
});
