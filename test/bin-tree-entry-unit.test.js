"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sEntry = path.join( __dirname, "..", "bin", "tree" );

// @spec specs/build-concord-cli-entry.md
// @proves s-c744tt
/* {#ut-tmjddv} */ test( "bin/tree is executable and forwards its invocation and streams", () => {
  expect( path.extname( sEntry )).toBe( "" );
  expect( fs.statSync( sEntry ).mode & 0o111 ).not.toBe( 0 );
  expect( fs.readFileSync( sEntry, "utf8" ).split( "\n" )[ 0 ])
    .toBe( "#!/usr/bin/env node" );

  const vsArg = [ "--output", "tmp/concord-tree.html" ];
  const vsStdout = [], vsStderr = [];
  const aProcess = {
    argv: [ process.execPath, sEntry, ...vsArg ],
    cwd: () => "/project/root",
    stdout: { write: ( s ) => vsStdout.push( s ) },
    stderr: { write: ( s ) => vsStderr.push( s ) },
    exitCode: 0
  };
  let aForwarded = null;
  const fzTree = ( ...vaArg ) => {
    aForwarded = vaArg;
    vaArg[ 2 ]( "stdout line\n" );
    vaArg[ 3 ]( "stderr line\n" );
    return 23;
  };

  vm.runInNewContext( fs.readFileSync( sEntry, "utf8" ), {
    require: ( sRequest ) => {
      expect( sRequest ).toBe( "../scripts/tree.js" );
      return { fzTree };
    },
    process: aProcess
  }, { filename: sEntry });

  expect( aForwarded.slice( 0, 2 )).toEqual([ vsArg, "/project/root" ]);
  expect( aForwarded ).toHaveLength( 4 );
  expect( vsStdout ).toEqual([ "stdout line\n" ]);
  expect( vsStderr ).toEqual([ "stderr line\n" ]);
  expect( aProcess.exitCode ).toBe( 23 );
});
