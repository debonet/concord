"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain, sUsage } = require( "../scripts/remap.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sRoot = path.join( __dirname, "..", "tmp", "remap-command-unit" );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-mv1cre
// @proves s-kfjm7a
/* {#ut-ikcoje} */ test( "remap validates arguments and delegates with the selected mode", () => {
  const aReader = { project: true };
  const fContext = jest.fn(() => ({ sProblem: null, reader: aReader }));
  const fAssign = jest.fn(() => 7 );
  const aDeps = { faContextModel: fContext, fzAssign: fAssign };
  let sOut = "";
  let sErr = "";
  const fWrite = ( sText ) => { sOut += sText; };
  const fWriteErr = ( sText ) => { sErr += sText; };

  assert.strictEqual( fzMain( [], "/project", fWrite, fWriteErr, aDeps ), 7 );
  expect( fContext ).toHaveBeenCalledWith( "/project" );
  expect( fAssign ).toHaveBeenLastCalledWith( aReader, fWrite, false );

  assert.strictEqual(
    fzMain( [ "--migrate-implementation-identities" ], "/project",
      fWrite, fWriteErr, aDeps ), 7
  );
  expect( fAssign ).toHaveBeenLastCalledWith( aReader, fWrite, true );

  sOut = "";
  assert.strictEqual( fzMain( [ "--help" ], "/project", fWrite, fWriteErr, aDeps ), 0 );
  assert.strictEqual( sOut, sUsage );

  sOut = "";
  sErr = "";
  const nContextCalls = fContext.mock.calls.length;
  assert.strictEqual( fzMain( [ "--unknown" ], "/project", fWrite, fWriteErr, aDeps ), 2 );
  assert.strictEqual( sOut, "" );
  assert.strictEqual( sErr, sUsage );
  assert.strictEqual( fContext.mock.calls.length, nContextCalls );

  sErr = "";
  assert.strictEqual( fzMain( [ "--hash", "s-aaaaaa" ], "/project",
    fWrite, fWriteErr, aDeps ), 2 );
  assert.strictEqual( sOut, "" );
  assert.strictEqual( sErr, sUsage );
  expect( fContext ).toHaveBeenCalledTimes( nContextCalls );

  sErr = "";
  const aBadContext = { faContextModel: () => ({ sProblem: "bad concord.json" }) };
  assert.strictEqual( fzMain( [], "/project", fWrite, fWriteErr, aBadContext ), 2 );
  assert.strictEqual( sErr, "remap: bad concord.json\n" );

  sErr = "";
  const aThrowingAssign = {
    faContextModel: () => ({ sProblem: null, reader: aReader }),
    fzAssign: () => { throw new Error( "assignment failed" ); }
  };
  assert.strictEqual(
    fzMain( [], "/project", fWrite, fWriteErr, aThrowingAssign ), 1
  );
  assert.strictEqual( sErr, "remap: assignment failed\n" );

  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "test" ],
    ignored_directories: [],
    implementation_identity_version: 1
  });
  fs.writeFileSync( path.join( sRoot, "specs", "remap.md" ),
    "# Remap\n\n* {#s-a1b2c3 <arch} A remap contract.\n" );
  fs.writeFileSync( path.join( sRoot, "test", "remap.test.js" ),
    "// @proves s-a1b2c3@1234567\n"
      + '/* {#ut-?} */ test( "remap target", () => {} );\n' );
  sOut = "";
  sErr = "";
  assert.strictEqual( fzMain( [], sRoot, fWrite, fWriteErr ), 0 );
  const sRemapped = fs.readFileSync(
    path.join( sRoot, "test", "remap.test.js" ), "utf8"
  );
  expect( sRemapped ).toMatch( /@proves s-a1b2c3\n/ );
  expect( sRemapped ).not.toContain( "s-a1b2c3@1234567" );
  expect( sRemapped ).toMatch( /\{#ut-[a-z0-9]{6}\}/ );
});
