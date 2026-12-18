"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sEntry = path.join( __dirname, "../bin/link-propose" );

// @spec modules/module-f2ed34cd721f0baa/specs/build-concord-cli-entry.md
// @spec specs/build.md
// @proves s-c744tt
// @proves s-92u5vq
/* {#ut-l2w6tf} */ test( "bin/link-propose loads its own utility and forwards the project context", () => {
  expect( path.extname( sEntry )).toBe( "" );
  expect( fs.statSync( sEntry ).mode & 0o111 ).not.toBe( 0 );
  const sSource = fs.readFileSync( sEntry, "utf8" );
  expect( sSource.split( "\n" )[ 0 ]).toBe( "#!/usr/bin/env node" );

  const vsArg = [ "--report", "--json" ];
  const vsStdout = [], vsStderr = [];
  const aProcess = {
    argv: [ process.execPath, sEntry, ...vsArg ],
    cwd: () => "/adopting/project",
    stdout: { write: ( s ) => vsStdout.push( s ) },
    stderr: { write: ( s ) => vsStderr.push( s ) },
    exitCode: 0
  };
  let aForwarded = null;
  const fzMain = ( ...vaArg ) => {
    aForwarded = vaArg;
    vaArg[ 2 ]( "report\n" );
    vaArg[ 3 ]( "diagnostic\n" );
    return 19;
  };

  vm.runInNewContext( sSource, {
    require: ( sRequest ) => {
      expect( sRequest ).toBe( "../scripts/link-propose.js" );
      return { fzMain };
    },
    process: aProcess
  }, { filename: sEntry });

  expect( aForwarded.slice( 0, 2 )).toEqual([ vsArg, "/adopting/project" ]);
  expect( aForwarded ).toHaveLength( 4 );
  expect( vsStdout ).toEqual([ "report\n" ]);
  expect( vsStderr ).toEqual([ "diagnostic\n" ]);
  expect( aProcess.exitCode ).toBe( 19 );
});
