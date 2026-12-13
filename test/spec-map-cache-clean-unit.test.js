"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fClearCache } = require( "../scripts/spec-map-cache.js" );

const sRoot = path.join( __dirname, "..", "tmp",
  `spec-map-cache-clean-unit-${process.pid}` );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec specs/concord-process.md
// @proves s-nl7dsj
/* {#ut-svb891} */ test( "clean removes both cache locations and is idempotent", () => {
  const sPathGitCache = path.join( sRoot, ".git", "spec-map", "cache" );
  const sPathTempCache = path.join( sRoot, "tmp", "spec-map", "cache" );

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

// @spec specs/modularization-report.md
// @proves s-k07am6
// @proves s-w3tkc0
/* {#ut-6gko4t} */ test( "clean preserves module metadata and unrelated cache data", () => {
  const sPathGitCache = path.join( sRoot, ".git", "spec-map", "cache" );
  const sPathTempCache = path.join( sRoot, "tmp", "spec-map", "cache" );
  const sPathOther = path.join( sRoot, "tmp", "spec-map", "other", "keep" );
  const sPathReport = path.join( sRoot, ".concord", "modularization-report.json" );
  const sPathNames = path.join( sRoot, ".concord", "module-names.json" );
  const sPathDecision = path.join(
    sRoot, ".concord", "modularization-decisions", "example.json"
  );

  [ sPathGitCache, sPathTempCache, path.dirname( sPathOther ),
    path.dirname( sPathReport ), path.dirname( sPathDecision )
  ].forEach(( sPath ) => fs.mkdirSync( sPath, { recursive: true }));
  fs.mkdirSync( path.dirname( sPathNames ), { recursive: true });
  [ sPathGitCache, sPathTempCache ].forEach(( sPath ) =>
    fs.writeFileSync( path.join( sPath, "entry.bin" ), "cached data" ));
  fs.writeFileSync( sPathOther, "other data" );
  fs.writeFileSync( sPathReport, "report data" );
  fs.writeFileSync( sPathNames, "names data" );
  fs.writeFileSync( sPathDecision, "decision data" );

  fClearCache( sRoot );

  assert.strictEqual( fs.readFileSync( sPathOther, "utf8" ), "other data" );
  assert.strictEqual( fs.readFileSync( sPathReport, "utf8" ), "report data" );
  assert.strictEqual( fs.readFileSync( sPathNames, "utf8" ), "names data" );
  assert.strictEqual( fs.readFileSync( sPathDecision, "utf8" ), "decision data" );
});
