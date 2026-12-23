"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ParseCache } = require( "../../project-index/scripts/parse-cache.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirFixture = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "concord-cache-reuse-integration-" + process.pid
);

beforeEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
});

afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));

// @proves s-mc9anz
// @proves s-zhg7ac
/* {#it-vx9hff} */ test( "parse data and statement hashes both reuse cached results across invocations", () => {
  let cParse = 0;
  let cHash = 0;
  const aFile = {
    sPath: "specs/a.md", sText: "alpha", nSize: "5", sMtimeNs: "1"
  };
  const fxParse = ( aInput ) => ( cParse++, aInput.sText );
  const fsHash = ( sText ) => ( cHash++, "hash:" + sText );

  const aCold = new ParseCache( sDirFixture, "full-cache-contract" );
  expect( aCold.fxParse( "spec", aFile, fxParse )).toBe( "alpha" );
  expect( aCold.fsHash( "statement", fsHash )).toBe( "hash:statement" );

  const aWarm = new ParseCache( sDirFixture, "full-cache-contract" );
  expect( aWarm.fxParse( "spec", aFile, fxParse )).toBe( "alpha" );
  expect( aWarm.fsHash( "statement", fsHash )).toBe( "hash:statement" );
  expect( cParse ).toBe( 1 );
  expect( cHash ).toBe( 1 );
});
