// @spec modules/module-df1928771e9f36ba/specs/specification-integrity-writer.md
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  sFile, fzWriteIntegrity, fzWriteSpecificationIntegrity
} = require( "../scripts/specification-integrity-writer.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/specification-integrity-writer-unit-" )
);
afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

beforeEach(() => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fs.mkdirSync( sDirRoot, { recursive: true });
});

// @proves s-ugwwrs
/* {#ut-9wy6jk} */ test( "integrity writer creates the ledger in sorted durable form", () => {
  const aResult = { aNext: { statements: {
      "s-zzz999": { hash: "f".repeat( 64 ), status: "retired", algorithmVersion: 1 },
      "s-aaa111": { hash: "0".repeat( 64 ), status: "active", algorithmVersion: 2 }
  }}};
  fzWriteSpecificationIntegrity( sDirRoot, aResult );
  const sLedgerPath = path.join( sDirRoot, sFile );
  expect( JSON.parse( fs.readFileSync( sLedgerPath, "utf8" ))).toEqual({
    version: 2,
    statements: aResult.aNext.statements
  });
});

// @proves s-418c79
/* {#ut-vkrwcf} */ test( "integrity records are written with ids in sorted order", () => {
  const aResult = { aNext: { statements: {
    "s-zzz999": { hash: "f".repeat( 64 ), status: "retired", algorithmVersion: 1 },
    "s-aaa111": { hash: "0".repeat( 64 ), status: "active", algorithmVersion: 2 }
  }}};
  fzWriteIntegrity( sDirRoot, aResult, "nested/integrity-test.json" );
  const sLedgerPath = path.join( sDirRoot, "nested", "integrity-test.json" );
  expect( fs.readFileSync( sLedgerPath, "utf8" )).toBe( JSON.stringify({
    version: 2,
    statements: {
      "s-aaa111": { hash: "0".repeat( 64 ), status: "active", algorithmVersion: 2 },
      "s-zzz999": { hash: "f".repeat( 64 ), status: "retired", algorithmVersion: 1 }
    }
  }, null, 2 ) + "\n" );
});

// @proves s-4w7k2p
/* {#ut-rst007} */ test( "integrity replacement leaves the previous complete ledger intact on write failure", () => {
  const aBefore = { version: 2, statements: {
    "s-old001": { hash: "a".repeat( 64 ), status: "active", algorithmVersion: 2 }
  }};
  const aNext = { version: 2, statements: {
    ...aBefore.statements,
    "s-new001": { hash: "b".repeat( 64 ), status: "active", algorithmVersion: 2 }
  }};
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  const sPath = path.join( sDirRoot, sFile );
  const sBefore = JSON.stringify( aBefore, null, 2 ) + "\n";
  fs.writeFileSync( sPath, sBefore );

  const fRename = jest.spyOn( fs, "renameSync" ).mockImplementation(() => {
    throw new Error( "rename denied" );
  });
  expect(() => fzWriteSpecificationIntegrity( sDirRoot, { aNext }))
    .toThrow( "rename denied" );
  fRename.mockRestore();

  expect( fs.readFileSync( sPath, "utf8" )).toBe( sBefore );
  expect( fs.readdirSync( path.dirname( sPath )).filter(( sName ) => (
    sName.endsWith( ".tmp" )
  ))).toEqual([]);
});
