"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fsHead } = require( "../scripts/modularization.js" );

const sRoot = path.join( __dirname, "..", "tmp",
  `modularization-fs-head-${process.pid}` );

beforeEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));
afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec specs/modularization.md
// @proves s-vd3cy2
/* {#ut-urefqm} */ test( "fsHead returns the current committed Git HEAD", () => {
  fs.mkdirSync( sRoot, { recursive: true });
  assert.strictEqual( spawnSync( "git", [ "init", "--quiet" ], {
    cwd: sRoot, encoding: "utf8"
  }).status, 0 );
  assert.strictEqual( spawnSync( "git", [ "-c", "user.name=Test",
    "-c", "user.email=test@example.com", "-C", sRoot,
    "commit", "--quiet", "--allow-empty", "-m", "initial" ], {
    encoding: "utf8"
  }).status, 0 );

  const aExpected = spawnSync( "git", [ "rev-parse", "HEAD" ], {
    cwd: sRoot, encoding: "utf8"
  });
  assert.strictEqual( aExpected.status, 0 );
  assert.strictEqual( fsHead( sRoot ), aExpected.stdout.trim() );
});

// @proves s-vd3cy2
/* {#ut-palhw9} */ test( "fsHead returns null when HEAD cannot be resolved", () => {
  fs.mkdirSync( sRoot, { recursive: true });
  assert.strictEqual( spawnSync( "git", [ "init", "--quiet" ], {
    cwd: sRoot, encoding: "utf8"
  }).status, 0 );
  assert.strictEqual( fsHead( sRoot ), null );
});
