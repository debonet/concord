"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const { fClearCache } = require( "../scripts/parse-cache.js" );

let sRoot;

beforeEach(() => {
  sRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-incremental-clean-" ));
});

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-cs7m2n
// @proves s-aq5j0m
// @proves s-u3j6cn
/* {#ut-v6k3p9} */ test( "clean discards prior incremental test and coverage caches", () => {
  const sPathCache = path.join( sRoot, ".git/concord/cache/index" );
  const sPathCoverage = path.join( sRoot, "tmp/spec-coverage/incremental/completed.json" );
  fs.mkdirSync( path.dirname( sPathCache ), { recursive: true });
  fs.mkdirSync( path.dirname( sPathCoverage ), { recursive: true });
  fs.writeFileSync( sPathCache, "cached index" );
  fs.writeFileSync( sPathCoverage, "completed run" );
  fClearCache( sRoot );
  assert.strictEqual( fs.existsSync( sPathCache ), false );
  assert.strictEqual( fs.existsSync( path.dirname( sPathCoverage )), false );
});
