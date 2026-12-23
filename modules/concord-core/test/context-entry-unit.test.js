"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sPathEntry = path.join( __dirname, "../bin/context" );

// @proves s-wq42my
// @proves s-abvpic
/* {#ut-m0nnzs} */ test( "context executable forwards arguments, caller streams, directory, and status", () => {
  const sSource = fs.readFileSync( sPathEntry, "utf8" );
  let aCall = null;
  let sStdout = "";
  let sStderr = "";
  const aProcess = {
    argv: [ "/node", sPathEntry, "--for", "architect" ],
    cwd: () => "/project",
    stdout: { write: ( s ) => { sStdout += s; } },
    stderr: { write: ( s ) => { sStderr += s; } },
    exitCode: 0
  };

  vm.runInNewContext( sSource, {
    process: aProcess,
    require: ( sRequest ) => {
      assert.strictEqual( sRequest, "../scripts/context.js" );
      return {
        fzContext: ( ...aArgs ) => {
          aCall = aArgs;
          return 7;
        }
      };
    }
  }, { filename: sPathEntry });

  assert.ok( aCall );
  assert.deepStrictEqual( Array.from( aCall[ 0 ]), [ "--for", "architect" ] );
  assert.strictEqual( aCall[ 1 ], "/project" );
  aCall[ 2 ]( "context output\n" );
  aCall[ 3 ]( "context diagnostic\n" );
  assert.strictEqual( sStdout, "context output\n" );
  assert.strictEqual( sStderr, "context diagnostic\n" );
  assert.strictEqual( aProcess.exitCode, 7 );
});
