"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord.js" );

// @proves s-9f3pi6
/* {#it-risbtf} */ test( "the master command rejects the retired spec-map alias", () => {
  let sErr = "";
  const cExit = fzMain(
    [ "spec-map", "--hash", "s-abc123" ], "/project", () => {},
    ( s ) => { sErr += s; }
  );
  assert.strictEqual( cExit, 2 );
  assert.match( sErr, /usage: concord <utility>/ );
});

// @proves s-25pysf
// @proves s-ug1vm8
// @proves s-0s28zu
/* {#it-rj4vdi} */ test( "the migration guide maps old invocations before release 0.0.13", () => {
  const sGuide = fs.readFileSync(
    path.join( __dirname, "..", "docs", "migration-20261213.md" ), "utf8"
  );
  expect( sGuide ).toContain( "0.0.13" );
  expect( sGuide ).toContain( "concord diagnostics" );
  expect( sGuide ).toContain( "concord validate" );
  expect( sGuide ).toContain( "concord remap" );
  expect( sGuide ).toContain( "concord migrate" );
  expect( sGuide ).toContain( "--cache-checksum" );
  expect( sGuide ).toContain( "concord clean" );
  expect( fs.existsSync( path.join( __dirname, "..", "bin", "spec-map" )))
    .toBe( false );
});

/* {#it-wmtujf} */ test( "the compatibility adapter file is removed", () => {
  expect( fs.existsSync( path.join( __dirname, "..", "scripts", "spec-map.js" )))
    .toBe( false );
});
