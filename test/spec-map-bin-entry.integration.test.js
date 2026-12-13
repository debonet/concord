"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { fzMain } = require( "../scripts/spec-map.js" );

const sEntry = path.join( __dirname, "..", "bin", "spec-map" );

// @proves s-92u5vq
// @proves s-nlzrlr
/* {#it-xwo5mc} */ test( "spec-map compatibility binary forwards project context and query output", () => {
  const sSource = fs.readFileSync( sEntry, "utf8" );
  const aCalls = [];
  let sStdout = "", sStderr = "";
  const aProcess = {
    argv: [ process.execPath, sEntry, "--hash", "s-aaaaaa" ],
    cwd: () => "/adopting/project",
    stdout: { write: ( s ) => { sStdout += s; } },
    stderr: { write: ( s ) => { sStderr += s; } },
    exitCode: 0
  };
  const fzMainWithRunner = ( ...aArgs ) => fzMain( ...aArgs, {
    spawnSync: ( ...aSpawnArgs ) => {
      aCalls.push( aSpawnArgs );
      return { status: 0, stdout: "0123456\n", stderr: "query diagnostic\n" };
    }
  });

  vm.runInNewContext( sSource, {
    process: aProcess,
    require: ( sRequest ) => {
      assert.strictEqual( sRequest, "../scripts/spec-map.js" );
      return { fzMain: fzMainWithRunner };
    }
  }, { filename: sEntry });

  assert.deepStrictEqual( aCalls, [[
    process.execPath,
    [ path.resolve( __dirname, "..", "bin", "query" ), "--hash", "s-aaaaaa" ],
    { cwd: "/adopting/project", encoding: "utf8" }
  ]]);
  assert.strictEqual( sStdout, "0123456\n" );
  assert.match( sStderr, /spec-map is deprecated/ );
  assert.ok( sStderr.endsWith( "query diagnostic\n" ));
  assert.strictEqual( aProcess.exitCode, 0 );
});
