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

  vsStdout.length = 0;
  vsStderr.length = 0;
  aForwarded = null;
  const vaOldArgv = process.argv;
  const nOldExitCode = process.exitCode;
  const fStdout = jest.spyOn( process.stdout, "write" )
    .mockImplementation(( s ) => { vsStdout.push( s ); return true; });
  const fStderr = jest.spyOn( process.stderr, "write" )
    .mockImplementation(( s ) => { vsStderr.push( s ); return true; });
  try {
    jest.doMock( "../scripts/propose-modules.js", () => ({ fzMain }));
    process.argv = [ process.execPath, sBin, ...vsArg ];
    process.exitCode = 0;
    jest.isolateModules(() => require( sBin ));
    expect( aForwarded.slice( 0, 2 )).toEqual([ vsArg, process.cwd() ]);
    expect( aForwarded ).toHaveLength( 4 );
    expect( vsStdout ).toEqual([ "prompt output\n" ]);
    expect( vsStderr ).toEqual([ "diagnostic output\n" ]);
    expect( process.exitCode ).toBe( 23 );
  }
  finally {
    fStdout.mockRestore();
    fStderr.mockRestore();
    process.argv = vaOldArgv;
    process.exitCode = nOldExitCode;
    jest.dontMock( "../scripts/propose-modules.js" );
    jest.resetModules();
  }
});
