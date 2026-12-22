"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ParseCache } = require( "../scripts/parse-cache.js" );
const { fWriteConcord } = require( "../../../../test/concord-fixture.js" );

const sDirFixture = path.join(
  __dirname, "..", "tmp", "concord-cache-hash-unit-" + process.pid
);

beforeEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
});

afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));

// @proves s-zhg7ac
/* {#ut-y9byw1} */ test( "ParseCache reuses statement hashes for unchanged text", () => {
  let cHash = 0;
  const fsHash = ( sText ) => ( cHash++, "hash:" + sText );
  const aCold = new ParseCache( sDirFixture, "hash-unit" );
  expect( aCold.fsHash( "statement", fsHash )).toBe( "hash:statement" );

  const aWarm = new ParseCache( sDirFixture, "hash-unit" );
  expect( aWarm.fsHash( "statement", fsHash )).toBe( "hash:statement" );
  expect( cHash ).toBe( 1 );

  expect( aWarm.fsHash( "changed statement", fsHash ))
    .toBe( "hash:changed statement" );
  expect( cHash ).toBe( 2 );
});
