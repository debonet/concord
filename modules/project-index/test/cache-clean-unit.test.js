"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fClearCache } = require( "../scripts/parse-cache.js" );

const sRoot = path.join( __dirname, "..", "tmp",
  `concord-cache-clean-unit-${process.pid}` );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec specs/concord-process.md
// @proves s-nl7dsj
// @proves s-rm0019
// @proves s-55c4ab
// @proves s-b80636
/* {#ut-svb891} */ test( "clean removes both cache locations and is idempotent", () => {
  const sPathGitCache = path.join( sRoot, ".git", "concord", "cache" );
  const sPathTempCache = path.join( sRoot, "tmp", "concord", "cache" );

  [ sPathGitCache, sPathTempCache ].forEach(( sPath ) => {
    fs.mkdirSync( sPath, { recursive: true });
    fs.writeFileSync( path.join( sPath, "entry.bin" ), "cached data" );
  });

  fClearCache( sRoot );

  assert.strictEqual( fs.existsSync( sPathGitCache ), false );
  assert.strictEqual( fs.existsSync( sPathTempCache ), false );
  assert.doesNotThrow(() => fClearCache( sRoot ),
    "clearing a missing cache is successful and repeatable" );
});
