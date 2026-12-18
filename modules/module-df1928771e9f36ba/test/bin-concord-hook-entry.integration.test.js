"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

// @proves s-92u5vq
/* {#it-j42czj} */ test( "concord-hook entry forwards its process context to fzMain", () => {
  const sPathEntry = path.join( require("path").resolve(__dirname, "../../../test"),
    "../modules/module-df1928771e9f36ba/bin/concord-hook" );
  const sSource = fs.readFileSync( sPathEntry, "utf8" );
  const sPathRunner = path.join(
    require("path").resolve(__dirname, "../../../test"), "../modules/module-df1928771e9f36ba/scripts/concord-hook-entry.js"
  );
  const sSourceRunner = fs.readFileSync( sPathRunner, "utf8" );
  const aEnv = { PROJECT_SETTING: "project-value" };
  const aCalls = [];
  let sStdout = "";
  let sStderr = "";
  const aProcess = {
    argv: [ "/usr/bin/node", sPathEntry, "--install", "--quiet" ],
    cwd: () => "/project/root",
    env: aEnv,
    stdout: { write: ( s ) => { sStdout += s; } },
    stderr: { write: ( s ) => { sStderr += s; } },
    exitCode: 0
  };
  const fzMain = ( ...aArgs ) => {
    aCalls.push( aArgs );
    aArgs[ 2 ]( "stdout from utility\n" );
    aArgs[ 3 ]( "stderr from utility\n" );
    return 17;
  };

  const aRunnerModule = { exports: {} };
  vm.runInNewContext( sSourceRunner, {
    process: aProcess,
    require: ( sModule ) => {
      assert.strictEqual( sModule, "./concord-hook.js" );
      return { fzMain };
    },
    module: aRunnerModule
  }, { filename: sPathRunner });
  vm.runInNewContext( sSource, {
    process: aProcess,
    require: ( sModule ) => {
      assert.strictEqual( sModule, "../scripts/concord-hook-entry.js" );
      return aRunnerModule.exports;
    }
  }, { filename: sPathEntry });

  assert.strictEqual( aCalls.length, 1 );
  assert.deepStrictEqual( Array.from( aCalls[ 0 ][ 0 ]), [ "--install", "--quiet" ]);
  assert.strictEqual( aCalls[ 0 ][ 1 ], "/project/root" );
  assert.strictEqual( aCalls[ 0 ][ 4 ], aEnv );
  aCalls[ 0 ][ 2 ]( "forwarded stdout\n" );
  aCalls[ 0 ][ 3 ]( "forwarded stderr\n" );
  assert.strictEqual( sStdout, "stdout from utility\nforwarded stdout\n" );
  assert.strictEqual( sStderr, "stderr from utility\nforwarded stderr\n" );
  assert.strictEqual( aProcess.exitCode, 17 );
});
