"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain, sUsage } = require( "../scripts/remap.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sRoot = path.join( __dirname, "../../../tmp/remap-command-unit" );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-mv1cre
// @proves s-kfjm7a
// @proves s-w9v1c5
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
    fzMain( [ "--assign" ], "/project", fWrite, fWriteErr, aDeps ), 7
  );
  expect( fAssign ).toHaveBeenLastCalledWith( aReader, fWrite, false );

  assert.strictEqual(
    fzMain( [ "--assign", "--migrate-implementation-identities" ],
      "/project", fWrite, fWriteErr, aDeps ), 7
  );
  expect( fAssign ).toHaveBeenLastCalledWith( aReader, fWrite, true );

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
  assert.strictEqual( fzMain( [ "--strip-motive-hashes" ], "/project",
    fWrite, fWriteErr, aDeps ), 2 );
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

// @proves s-6v2n8q
// @proves s-4p6w8y
// @proves s-8j2nq4
// @proves s-3m8v2c
// @proves s-7c1p5m
// @proves s-9q3b6x
/* {#ut-rst005} */ test( "restore-retired validates its standalone batch and delegates atomically", () => {
  const aModel = { vaMarker: [] };
  const aLedger = { version: 2, statements: {} };
  const fContext = jest.fn(() => ({ sProblem: null, aModel, reader: {} }));
  const fIntegrity = jest.fn(() => ({ sProblem: null, aLedger }));
  const fRestore = jest.fn(() => ({
    vaRestoredIds: [ "s-abc123", "s-def456" ], vaProblems: []
  }));
  const fAssign = jest.fn();
  const aDeps = {
    faContextModel: fContext,
    faSpecificationIntegrity: fIntegrity,
    fzRestoreRetiredSpecificationRecords: fRestore,
    fzAssign: fAssign
  };
  let sOut = "";
  let sErr = "";
  const fWrite = ( sText ) => { sOut += sText; };
  const fWriteErr = ( sText ) => { sErr += sText; };

  assert.strictEqual( fzMain(
    [ "--restore-retired", "s-abc123", "s-def456" ],
    "/project", fWrite, fWriteErr, aDeps
  ), 0 );
  expect( fIntegrity ).toHaveBeenCalledWith( "/project", aModel );
  expect( fRestore ).toHaveBeenCalledWith(
    "/project", aModel, aLedger, [ "s-abc123", "s-def456" ]
  );
  expect( fAssign ).not.toHaveBeenCalled();
  expect( sOut ).toBe(
    "restored retired specification #s-abc123\n"
      + "restored retired specification #s-def456\n"
  );

  sOut = "";
  sErr = "";
  fIntegrity.mockReturnValue({ sProblem: "integrity ledger is unreadable" });
  assert.strictEqual( fzMain(
    [ "--restore-retired", "s-abc123" ], "/project",
    fWrite, fWriteErr, aDeps
  ), 2 );
  expect( sOut ).toBe( "" );
  expect( sErr ).toBe( "remap: integrity ledger is unreadable\n" );
  expect( fRestore ).toHaveBeenCalledTimes( 1 );
  fIntegrity.mockReturnValue({ sProblem: null, aLedger });

  const nCalls = fContext.mock.calls.length;
  for( const vsBad of [
    [ "--restore-retired" ],
    [ "--restore-retired", "not-an-id" ],
    [ "--restore-retired", "s-abc123", "--assign" ],
    [ "--assign", "--restore-retired", "s-abc123" ],
    [ "--restore-retired", "s-abc123", "--migrate-implementation-identities" ],
    [ "--migrate-implementation-identities", "--restore-retired", "s-abc123" ]
  ]){
    sOut = "";
    sErr = "";
    assert.strictEqual(
      fzMain( vsBad, "/project", fWrite, fWriteErr, aDeps ), 2
    );
    expect( sOut ).toBe( "" );
    expect( sErr ).toBe( sUsage );
  }
  expect( fContext ).toHaveBeenCalledTimes( nCalls );
  expect( fRestore ).toHaveBeenCalledTimes( 1 );
});

// @proves s-6v2n8q
// @proves s-4p6w8y
/* {#ut-rst006} */ test( "restore-retired reports rejected ids and ledger write failures", () => {
  const aModel = {};
  const fContext = () => ({ sProblem: null, aModel });
  const aDeps = {
    faContextModel: fContext,
    faSpecificationIntegrity: () => ({ sProblem: null, aLedger: {} }),
    fzRestoreRetiredSpecificationRecords: () => ({
      vaRestoredIds: [],
      vaProblems: [
        { sId: "s-abc123", sReason: "active marker does not match hash" },
        { sId: null, sReason: "cannot write ledger: disk full" }
      ]
    })
  };
  const fAssign = jest.fn();
  aDeps.fzAssign = fAssign;
  let sErr = "";
  const fWrite = jest.fn();
  const fWriteErr = ( sText ) => { sErr += sText; };

  assert.strictEqual( fzMain(
    [ "--restore-retired", "s-abc123" ], "/project",
    fWrite, fWriteErr, aDeps
  ), 1 );
  expect( fWrite ).not.toHaveBeenCalled();
  expect( sErr ).toBe(
    "remap: #s-abc123: active marker does not match hash\n"
      + "remap: cannot write ledger: disk full\n"
  );
  expect( fAssign ).not.toHaveBeenCalled();
});
