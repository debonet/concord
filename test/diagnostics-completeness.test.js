// @spec specs/concord-process.md
"use strict";

const assert = require( "assert" );
const path = require( "path" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );

const sDirRoot = path.join( __dirname, ".." );

// @proves s-v7eqhv
/* {#it-z2s42o} */ test( "diagnostics reports test-unit counts", () => {
  let sOut = "";
  const cExit = fzDiagnostics(
    [], sDirRoot, ( s ) => { sOut += s; }
  );

  assert.strictEqual( cExit, 0 );
  assert.match( sOut, /\d+ unit tests?;/ );
  assert.match( sOut, /\d+ integration tests?;/ );
  assert.match( sOut, /\d+ unclassified legacy test units;/ );
  assert.match( sOut, /\d+ integration tests? spanning modules/ );
});
