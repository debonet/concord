"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzRunEntry } = require( "../scripts/concord-hook-entry.js" );

// @proves s-c744tt
/* {#ut-eiczml} */ test( "concord-hook is an executable extensionless Node command", () => {
  const sPathEntry = path.join( __dirname, "..", "bin", "concord-hook" );
  const aStat = fs.statSync( sPathEntry );
  const sSource = fs.readFileSync( sPathEntry, "utf8" );

  assert.strictEqual( path.extname( sPathEntry ), "" );
  assert.notStrictEqual( aStat.mode & 0o111, 0 );
  assert.strictEqual( sSource.split( "\n" )[ 0 ], "#!/usr/bin/env node" );
});

// @proves s-92u5vq
/* {#ut-8b4ltu} */ test( "concord-hook entry forwards dispatched stderr unchanged", () => {
  const sPathEntry = path.join( __dirname, "..", "bin", "concord-hook" );
  let sStderr = "";
  const aProcess = {
    argv: [ "/usr/bin/node", sPathEntry ],
    cwd: () => "/project/root",
    env: {},
    stdout: { write: () => {} },
    stderr: { write: ( s ) => { sStderr += s; } },
    exitCode: 0
  };
  let aForwarded = null;
  const fzMain = ( ...aArgs ) => {
    aForwarded = aArgs;
    const fWriteErr = aArgs[ 3 ];
    fWriteErr( "utility stderr\n" );
    return 17;
  };

  fzRunEntry( aProcess, fzMain );

  assert.deepStrictEqual( Array.from( aForwarded[ 0 ]), []);
  assert.strictEqual( aForwarded[ 1 ], "/project/root" );
  assert.strictEqual( aForwarded[ 4 ], aProcess.env );
  assert.strictEqual( sStderr, "utility stderr\n" );
  assert.strictEqual( aProcess.exitCode, 17 );
});
