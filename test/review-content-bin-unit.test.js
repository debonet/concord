"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBinPath = path.join( __dirname, "..", "bin", "review-content" );

// @proves s-c744tt
/* {#ut-rm2izd} */ test( "review-content entrypoint forwards arguments, streams, root, and exit status", () => {
  assert.match( fs.readFileSync( sBinPath, "utf8" ), /^#!\/usr\/bin\/env node\n/ );
  assert.notStrictEqual( fs.statSync( sBinPath ).mode & 0o111, 0 );
  const vsArg = [ "--unknown" ];
  const sRoot = "/fixture/project";
  const aCalls = [];
  const aProcess = {
    argv: [ process.execPath, sBinPath, ...vsArg ],
    exitCode: 0,
    cwd: () => sRoot,
    stdout: { write: ( s ) => { aCalls.push([ "stdout", s ]); } },
    stderr: { write: ( s ) => { aCalls.push([ "stderr", s ]); } }
  };
  const aContext = {
    process: aProcess,
    require: ( sModule ) => {
      assert.strictEqual( sModule, "../scripts/review-content.js" );
      return {
        fzMain: ( vaReceived, sReceivedRoot, fOut, fErr ) => {
          assert.deepStrictEqual( vaReceived, vsArg );
          assert.strictEqual( sReceivedRoot, sRoot );
          fOut( "unexpected stdout" );
          fErr( "usage: concord review-content\\n" );
          return 2;
        }
      };
    }
  };

  vm.runInNewContext( fs.readFileSync( sBinPath, "utf8" ), aContext, {
    filename: sBinPath
  });

  assert.strictEqual( aProcess.exitCode, 2 );
  assert.deepStrictEqual( aCalls, [
    [ "stdout", "unexpected stdout" ],
    [ "stderr", "usage: concord review-content\\n" ]
  ] );
});
