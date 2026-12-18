"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sDirRoot = path.join( __dirname, "../../.." );
const sPathEntry = path.join( sDirRoot,
  "modules/module-df1928771e9f36ba/bin/agents-sync" );

// @proves s-c744tt
// @proves s-4pq89a
// @proves s-y7klju
/* {#ut-v90f1l} */ test( "agents-sync executable passes the caller context to its utility", () => {
  const sSource = fs.readFileSync( sPathEntry, "utf8" );
  const aMode = fs.statSync( sPathEntry ).mode;
  assert.notStrictEqual( aMode & 0o111, 0 );
  assert.strictEqual( sSource.split( "\n" )[ 0 ], "#!/usr/bin/env node" );

  const aCalls = [];
  let sStdout = "";
  let sStderr = "";
  const aProcess = {
    argv: [ "/node", sPathEntry, "--dir", "agents" ],
    cwd: () => "/project",
    stdout: { write: ( s ) => { sStdout += s; } },
    stderr: { write: ( s ) => { sStderr += s; } },
    env: { HOME: "/project-home" },
    exitCode: 0
  };

  vm.runInNewContext( sSource, {
    process: aProcess,
    require: ( sRequest ) => {
      assert.strictEqual( sRequest, "../scripts/agents-sync.js" );
      return {
        fzMain: ( ...aArgs ) => {
          aCalls.push( aArgs );
          return 7;
        }
      };
    }
  }, { filename: sPathEntry });

  assert.strictEqual( aCalls.length, 1 );
  assert.deepStrictEqual( Array.from( aCalls[ 0 ][ 0 ]), [ "--dir", "agents" ] );
  assert.strictEqual( aCalls[ 0 ][ 1 ], "/project" );
  assert.strictEqual( aCalls[ 0 ][ 4 ], aProcess.env );
  aCalls[ 0 ][ 2 ]( "output\n" );
  aCalls[ 0 ][ 3 ]( "diagnostic\n" );
  assert.strictEqual( sStdout, "output\n" );
  assert.strictEqual( sStderr, "diagnostic\n" );
  assert.strictEqual( aProcess.exitCode, 7 );
});
