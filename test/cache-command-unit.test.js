"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain: fzClean } = require( "../scripts/clean.js" );

const sRoot = path.join( __dirname, "..", "tmp",
  `concord-cache-command-unit-${process.pid}` );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec specs/command-architecture.md
// @proves s-t7f2gm
// @proves s-xo02s8
// @proves s-itrb42
// @proves s-2db8a8
/* {#ut-faf66j} */ test( "clean removes the cache and reports success without reading settings", () => {
  const sPathGitCache = path.join( sRoot, ".git", "concord", "cache" );
  const sPathTempCache = path.join( sRoot, "tmp", "concord", "cache" );
  const sPathOther = path.join( sRoot, "tmp", "concord", "other", "keep" );
  const sPathOldFingerprint = path.join(
    sPathGitCache, "older-checker-fingerprint", "entry.bin"
  );
  [ sPathGitCache, sPathTempCache, path.dirname( sPathOther ),
    path.dirname( sPathOldFingerprint )
  ]
    .forEach(( sPath ) => fs.mkdirSync( sPath, { recursive: true }));
  [ sPathGitCache, sPathTempCache, path.dirname( sPathOldFingerprint )]
    .forEach(( sPath ) => fs.writeFileSync(
      path.join( sPath, "entry.bin" ), "cached data"
    ));
  fs.writeFileSync( sPathOther, "other data" );
  let sOut = "";
  let sErr = "";

  const cExit = fzClean(
    [], sRoot,
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; }
  );

  expect({ cExit, sOut, sErr }).toEqual({
    cExit: 0, sOut: "concord clean: cache cleared\n", sErr: ""
  });
  expect( fs.existsSync( sPathGitCache )).toBe( false );
  expect( fs.existsSync( sPathTempCache )).toBe( false );
  expect( fs.readFileSync( sPathOther, "utf8" )).toBe( "other data" );
});

// @spec specs/command-architecture.md
// @proves s-t7f2gm
/* {#ut-vmkc5e} */ test( "clean rejects extra arguments without clearing the cache", () => {
  const sPathCache = path.join( sRoot, "tmp", "concord", "cache" );
  const sPathCacheEntry = path.join( sPathCache, "entry.bin" );
  fs.mkdirSync( sPathCache, { recursive: true });
  fs.writeFileSync( sPathCacheEntry, "cached data" );

  let sOut = "";
  let sErr = "";
  const cRejected = fzClean(
    [ "--hashes" ], sRoot,
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; }
  );
  expect({ cRejected, sOut, sErr }).toEqual({
    cRejected: 2, sOut: "", sErr: expect.stringContaining( "usage: concord clean" )
  });
  expect( fs.readFileSync( sPathCacheEntry, "utf8" )).toBe( "cached data" );
});

// @spec specs/command-architecture.md
// @proves s-t7f2gm
// @proves s-69o630
// @proves s-w3tkc0
/* {#ut-0sc6us} */ test( "clean ignores malformed settings and preserves modularization decisions", () => {
  const sPathCache = path.join( sRoot, "tmp", "concord", "cache" );
  const sPathCacheEntry = path.join( sPathCache, "entry.bin" );
  const sPathSettings = path.join( sRoot, "concord.json" );
  const sPathDecision = path.join(
    sRoot, ".concord", "modularization-decisions", "example.json"
  );
  fs.mkdirSync( sPathCache, { recursive: true });
  fs.mkdirSync( path.dirname( sPathDecision ), { recursive: true });
  fs.writeFileSync( sPathCacheEntry, "cached data" );
  fs.writeFileSync( sPathSettings, "{ malformed" );
  fs.writeFileSync( sPathDecision, "decision data" );
  let sOut = "";
  let sErr = "";
  const cCleared = fzClean(
    [], sRoot,
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; }
  );
  expect({ cCleared, sOut, sErr }).toEqual({
    cCleared: 0, sOut: "concord clean: cache cleared\n", sErr: ""
  });
  expect( fs.existsSync( sPathCache )).toBe( false );
  expect( fs.readFileSync( sPathDecision, "utf8" )).toBe( "decision data" );
});
