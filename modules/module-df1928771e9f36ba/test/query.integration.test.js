"use strict";

const assert = require( "assert" );
const { spawnSync } = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/query.js" );

// @proves s-bj7aw1
/* {#it-n1fkoh} */ test( "query executable forwards help output and exit status", () => {
  const sRoot = fs.mkdtempSync( path.join( require("path").resolve(__dirname, "../../../test"), "../tmp/query-cli-" ));
  try{
    const aResult = spawnSync(
      process.execPath,
      [ path.join( require("path").resolve(__dirname, "../../../test"), "../bin/query" ), "--help" ],
      { cwd: sRoot, encoding: "utf8" }
    );
    assert.strictEqual( aResult.status, 0 );
    assert.match( aResult.stdout, /^usage: concord query / );
    assert.strictEqual( aResult.stderr, "" );
    assert.strictEqual( fs.readdirSync( sRoot ).length, 0 );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-p0iqya
/* {#it-sdu6c1} */ test( "query default lookup uses the project root", () => {
  const nExit = fzMain(
    [ "--hash", "s-9zerrb" ], path.join( require("path").resolve(__dirname, "../../../test"), ".." ), () => {},
    () => {}
  );
  assert.strictEqual( nExit, 0 );
});
