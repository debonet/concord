"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

// @proves s-p0iqya
/* {#ut-ivgcd7} */ test( "query binary forwards targeted lookups to its query operation", () => {
  const sPathEntry = path.join( __dirname, "..", "bin", "query" );
  const sSource = fs.readFileSync( sPathEntry, "utf8" );
  assert.notStrictEqual( fs.statSync( sPathEntry ).mode & 0o111, 0 );
  assert.strictEqual( sSource.split( "\n" )[ 0 ], "#!/usr/bin/env node" );

  const vsArgs = [ "--hash", "s-abcdef" ];
  const vaCall = [];
  let sStdout = "";
  let sStderr = "";
  const aProcess = {
    argv: [ process.execPath, sPathEntry, ...vsArgs ],
    cwd: () => "/project/root",
    stdout: { write: ( s ) => { sStdout += s; } },
    stderr: { write: ( s ) => { sStderr += s; } },
    exitCode: null
  };

  vm.runInNewContext( sSource, {
    process: aProcess,
    require: ( sRequest ) => {
      assert.strictEqual( sRequest, "../scripts/query.js" );
      return {
        fzMain: ( ...aArgs ) => {
          vaCall.push( aArgs );
          aArgs[ 2 ]( "query result\n" );
          aArgs[ 3 ]( "query diagnostic\n" );
          return 12;
        }
      };
    }
  }, { filename: sPathEntry });

  assert.strictEqual( vaCall.length, 1 );
  assert.deepStrictEqual( Array.from( vaCall[ 0 ][ 0 ]), vsArgs );
  assert.strictEqual( vaCall[ 0 ][ 1 ], "/project/root" );
  assert.strictEqual( typeof vaCall[ 0 ][ 2 ], "function" );
  assert.strictEqual( typeof vaCall[ 0 ][ 3 ], "function" );
  assert.strictEqual( sStdout, "query result\n" );
  assert.strictEqual( sStderr, "query diagnostic\n" );
  assert.strictEqual( aProcess.exitCode, 12 );
});
