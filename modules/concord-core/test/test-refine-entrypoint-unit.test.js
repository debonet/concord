"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

// @proves s-4pq89a
/* {#ut-d79q2m} */ test( "test-refine entrypoint forwards arguments, context, streams, and exit status", () => {
  const sSource = fs.readFileSync(
    path.join( __dirname, "../bin/test-refine" ), "utf8"
  );
  const vaArgv = [ "node", "bin/test-refine", "--next", "--shard", "9/18" ];
  const aCalls = [];
  let sStdout = "";
  let sStderr = "";
  const aProcess = {
    argv: vaArgv,
    cwd: () => "/project",
    stdout: { write: ( s ) => { sStdout += s; } },
    stderr: { write: ( s ) => { sStderr += s; } },
    exitCode: null
  };
  const aContext = {
    process: aProcess,
    require: ( sPathModule ) => {
      assert.strictEqual( sPathModule, "../../test-refinement/scripts/test-refine.js" );
      return {
        fzMain: ( ...aArgs ) => {
          aCalls.push( aArgs );
          aArgs[ 2 ]( "candidate output\n" );
          aArgs[ 3 ]( "diagnostic output\n" );
          return 19;
        }
      };
    }
  };

  vm.runInNewContext( sSource, aContext, { filename: "bin/test-refine" } );

  assert.strictEqual( aCalls.length, 1 );
  assert.deepStrictEqual( Array.from( aCalls[ 0 ][ 0 ]), vaArgv.slice( 2 ));
  assert.strictEqual( aCalls[ 0 ][ 1 ], "/project" );
  assert.strictEqual( typeof aCalls[ 0 ][ 2 ], "function" );
  assert.strictEqual( typeof aCalls[ 0 ][ 3 ], "function" );
  aCalls[ 0 ][ 2 ]( "forwarded stdout\n" );
  aCalls[ 0 ][ 3 ]( "forwarded stderr\n" );
  assert.strictEqual( sStdout, "candidate output\nforwarded stdout\n" );
  assert.strictEqual( sStderr, "diagnostic output\nforwarded stderr\n" );
  assert.strictEqual( aProcess.exitCode, 19 );
});
