"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord.js" );

// @proves s-6v1maj
/* {#it-risbtf} */ test( "the master command rejects the retired spec-map alias", () => {
  let sErr = "";
  const cExit = fzMain(
    [ "spec-map", "--hash", "s-abc123" ], "/project", () => {},
    ( s ) => { sErr += s; }
  );
  assert.strictEqual( cExit, 2 );
  assert.match( sErr, /usage: concord <utility>/ );
});

// @proves s-1z7c8n
// @proves s-ug1vm8
// @proves s-0s28zu
/* {#it-rj4vdi} */ test( "the migration guide maps old invocations before release 1.0.0", () => {
  const sGuide = fs.readFileSync(
    path.join( require("path").resolve(__dirname, "../../../test"), "../docs/migration-20261213.md" ), "utf8"
  );
  expect( sGuide ).toContain( "1.0.0" );
  expect( sGuide ).toContain( "concord diagnostics" );
  expect( sGuide ).toContain( "concord validate" );
  expect( sGuide ).toContain( "concord remap" );
  expect( sGuide ).toContain( "concord migrate" );
  expect( sGuide ).toContain( "--cache-checksum" );
  expect( sGuide ).toContain( "concord clean" );
  expect( fs.existsSync( path.join( require("path").resolve(__dirname, "../../../test"), "../bin/spec-map" )))
    .toBe( false );
});

/* {#it-wmtujf} */ test( "the compatibility adapter file is removed", () => {
  expect( fs.existsSync( path.join( require("path").resolve(__dirname, "../../../test"), "../scripts/spec-map.js" )))
    .toBe( false );
});
