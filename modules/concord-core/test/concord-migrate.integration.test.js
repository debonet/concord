"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

// @proves s-idlwf3
// @proves s-h8q2vp
/* {#it-oal4wn} */ test( "the concord-migrate bin wrapper invokes the migration command", () => {
  const sDir = fs.mkdtempSync( path.join( sDirRepo, "tmp/concord-migrate-bin-" ));
  try{
    const sAgents = path.join( sDir, "AGENTS.md" );
    fs.writeFileSync( sAgents, "This project does not use ConcordSTC.\n", "utf8" );
    const aResult = spawnSync(
      process.execPath,
      [ path.join( sDirRepo, "bin/concord-migrate" ) ],
      { cwd: sDir, encoding: "utf8" }
    );
    assert.strictEqual( aResult.status, 0 );
    assert.match( aResult.stdout, /updated the opt-out marker/ );
    assert.strictEqual( aResult.stderr, "" );
    assert.strictEqual(
      fs.readFileSync( sAgents, "utf8" ),
      "This project does not use Concord.\n"
    );
  } finally{
    fs.rmSync( sDir, { recursive: true, force: true });
  }
});

// @proves s-idlwf3
/* {#it-bcwzvz} */ test( "the concord-migrate bin wrapper reports invalid arguments", () => {
  const aResult = spawnSync(
    process.execPath,
    [ path.join( sDirRepo, "bin/concord-migrate" ), "--bogus" ],
    { cwd: sDirRepo, encoding: "utf8" }
  );
  assert.strictEqual( aResult.status, 2 );
  assert.strictEqual( aResult.stdout, "" );
  assert.strictEqual( aResult.stderr,
    "usage: concord migrate [--split-parts | --strip-motive-hashes | module-directories [--apply]]\n"
  );
});
