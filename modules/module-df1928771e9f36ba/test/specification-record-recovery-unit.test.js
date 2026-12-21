// @spec modules/module-df1928771e9f36ba/specs/specification-record-recovery.md
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsHash, fsHashVersion1 } = require(
  "../scripts/specification-integrity-hash.js"
);
const { sFile } = require( "../scripts/specification-integrity-writer.js" );
const { fzRestoreRetiredSpecificationRecords } = require(
  "../scripts/specification-record-recovery.js"
);

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/specification-record-recovery-unit-" )
);
afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

const faMarker = ( a = {}) => ({
  sType: "s", sId: "s-abc123", sPath: "spec/one.md", nLine: 3,
  sTextRaw: " obligation text\n", sList: "m-aaa111,s-bbb222@1234567",
  sParts: null, sSurface: null, sFor: null, sVia: null,
  bProbe: false, bNotImplemented: false, sSupersededBy: null,
  bMalformed: false, ...a
});

beforeEach(() => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fs.mkdirSync( sDirRoot, { recursive: true });
});

// @proves s-3p9q6m
// @proves s-4h6t9m
// @proves s-8h2r4k
// @proves s-5m7c1v
// @proves s-9t2g6m
// @proves s-7x4m9p
// @proves s-c9w1h3
// @proves s-1n4q7v
/* {#ut-rst001} */ test( "restores an exact retired record after a path-only move", () => {
  const aOriginal = faMarker({ sPath: "spec/old.md", nLine: 3 });
  const aMoved = faMarker({ sPath: "spec/new.md", nLine: 80 });
  const aLedger = { version: 2, statements: {
    "s-abc123": {
      hash: fsHash( aOriginal ), status: "retired", algorithmVersion: 2
    },
    "s-other1": {
      hash: "a".repeat( 64 ), status: "retired", algorithmVersion: 1
    }
  }};
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, sFile ), JSON.stringify( aLedger ));

  const fRename = jest.spyOn( fs, "renameSync" );
  const aResult = fzRestoreRetiredSpecificationRecords(
    sDirRoot, { vaMarker: [ aMoved ] }, aLedger, [ "s-abc123" ]
  );
  expect( fRename ).toHaveBeenCalledTimes( 1 );
  fRename.mockRestore();

  expect( aResult ).toEqual({ vaRestoredIds: [ "s-abc123" ], vaProblems: [] });
  const aWritten = JSON.parse( fs.readFileSync(
    path.join( sDirRoot, sFile ), "utf8"
  ));
  expect( aWritten ).toEqual({ version: 2, statements: {
    "s-abc123": {
      hash: aLedger.statements[ "s-abc123" ].hash,
      status: "active", algorithmVersion: 2
    },
    "s-other1": aLedger.statements[ "s-other1" ]
  }});
});

// @proves s-3p9q6m
// @proves s-8h2r4k
// @proves s-5m7c1v
// @proves s-7x4m9p
// @proves s-1n4q7v
/* {#ut-rst002} */ test( "restores a version-1 record with its exact saved hash and ledger version", () => {
  const aMarker = faMarker({ sId: "s-old001" });
  const aLedger = { version: 1, statements: {
    "s-old001": { hash: fsHashVersion1( aMarker ), status: "retired" },
    "s-old002": { hash: "b".repeat( 64 ), status: "retired" }
  }};
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, sFile ), JSON.stringify( aLedger ));

  const aResult = fzRestoreRetiredSpecificationRecords(
    sDirRoot, { vaMarker: [ aMarker ] }, aLedger, [ "s-old001" ]
  );

  expect( aResult.vaProblems ).toEqual([]);
  const aWritten = JSON.parse( fs.readFileSync(
    path.join( sDirRoot, sFile ), "utf8"
  ));
  expect( aWritten ).toEqual({ version: 1, statements: {
    "s-old001": { hash: aLedger.statements[ "s-old001" ].hash, status: "active" },
    "s-old002": aLedger.statements[ "s-old002" ]
  }});
});

// @proves s-3p9q6m
// @proves s-4h6t9m
// @proves s-8h2r4k
// @proves s-5m7c1v
// @proves s-5g2n8r
// @proves s-9t2g6m
// @proves s-7x4m9p
// @proves s-q2b7f5
/* {#ut-rst003} */ test.each([
  { sCase: "empty request", vsIds: [], vaMarker: [ faMarker() ], sExpected: "at least one specification id is required" },
  { sCase: "invalid saved hash", vsIds: [ "s-abc123" ], vaMarker: [ faMarker() ], sExpected: "invalid saved integrity record", bInvalidRecord: true },
  { sCase: "unknown id", vsIds: [ "s-unk001" ], vaMarker: [ faMarker() ], sExpected: "unknown specification id" },
  { sCase: "active id", vsIds: [ "s-abc123" ], vaMarker: [ faMarker() ], sExpected: "not retired", sStatus: "active" },
  { sCase: "duplicate request", vsIds: [ "s-abc123", "s-abc123" ], vaMarker: [ faMarker() ], sExpected: "duplicate requested id" },
  { sCase: "duplicate active marker", vsIds: [ "s-abc123" ], vaMarker: [ faMarker(), faMarker({ sPath: "spec/other.md" }) ], sExpected: "exactly one valid marker" },
  { sCase: "changed text", vsIds: [ "s-abc123" ], vaMarker: [ faMarker({ sTextRaw: "changed\n" }) ], sExpected: "does not match" },
  { sCase: "changed roots", vsIds: [ "s-abc123" ], vaMarker: [ faMarker({ sList: "m-other1" }) ], sExpected: "does not match" },
  { sCase: "changed flag", vsIds: [ "s-abc123" ], vaMarker: [ faMarker({ sSurface: "web" }) ], sExpected: "does not match" }
])( "refuses invalid restore candidate: $sCase", ({ vsIds, vaMarker, sExpected, sStatus, bInvalidRecord }) => {
  const aOriginal = faMarker();
  const aLedger = { version: 2, statements: {
    "s-abc123": {
      hash: bInvalidRecord ? "not-a-sha256-hash" : fsHash( aOriginal ),
      status: sStatus || "retired", algorithmVersion: 2
    }
  }};
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  const sPath = path.join( sDirRoot, sFile );
  const sBefore = JSON.stringify( aLedger );
  fs.writeFileSync( sPath, sBefore );

  const fRename = jest.spyOn( fs, "renameSync" );
  const aResult = fzRestoreRetiredSpecificationRecords(
    sDirRoot, { vaMarker }, aLedger, vsIds
  );

  expect( aResult.vaRestoredIds ).toEqual([]);
  expect( fRename ).not.toHaveBeenCalled();
  fRename.mockRestore();
  expect( aResult.vaProblems.some(( aProblem ) => (
    aProblem.sReason.includes( sExpected )
  ))).toBe( true );
  expect( aResult.vaProblems.every(( aProblem ) => (
    Object.hasOwn( aProblem, "sId" ) && Object.hasOwn( aProblem, "sReason" )
  ))).toBe( true );
  expect( fs.readFileSync( sPath, "utf8" )).toBe( sBefore );
});

// @proves s-3p9q6m
// @proves s-4h6t9m
// @proves s-5m7c1v
// @proves s-5g2n8r
// @proves s-9t2g6m
// @proves s-c9w1h3
// @proves s-q2b7f5
/* {#ut-rst004} */ test( "a mixed batch and a failed atomic write leave the old ledger intact", () => {
  const aMarker = faMarker();
  const aLedger = { version: 2, statements: {
    "s-abc123": {
      hash: fsHash( aMarker ), status: "retired", algorithmVersion: 2
    }
  }};
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  const sPath = path.join( sDirRoot, sFile );
  const sBefore = JSON.stringify( aLedger );
  fs.writeFileSync( sPath, sBefore );

  const fRename = jest.spyOn( fs, "renameSync" );
  const aMixed = fzRestoreRetiredSpecificationRecords(
    sDirRoot, { vaMarker: [ aMarker ] }, aLedger,
    [ "s-abc123", "s-missing" ]
  );
  expect( aMixed.vaRestoredIds ).toEqual([]);
  expect( fRename ).not.toHaveBeenCalled();
  expect( fs.readFileSync( sPath, "utf8" )).toBe( sBefore );

  fRename.mockImplementation(() => {
    throw new Error( "rename denied" );
  });
  const aWriteFailure = fzRestoreRetiredSpecificationRecords(
    sDirRoot, { vaMarker: [ aMarker ] }, aLedger, [ "s-abc123" ]
  );
  expect( fRename ).toHaveBeenCalledTimes( 1 );
  fRename.mockRestore();
  expect( aWriteFailure.vaRestoredIds ).toEqual([]);
  expect( aWriteFailure.vaProblems[ 0 ].sReason ).toContain( "rename denied" );
  expect( aWriteFailure.vaProblems[ 0 ].sId ).toBeNull();
  expect( fs.readFileSync( sPath, "utf8" )).toBe( sBefore );
  expect( fs.readdirSync( path.dirname( sPath )).filter(( sName ) => (
    sName.endsWith( ".tmp" )
  ))).toEqual([]);
});

// @proves s-9q3b6x
/* {#ut-w0y5yh} */ test( "restores a valid multi-id batch with one integrity write", () => {
  const aFirst = faMarker({ sId: "s-first1", sPath: "spec/first.md" });
  const aSecond = faMarker({ sId: "s-second", sPath: "spec/second.md" });
  const aLedger = { version: 2, statements: {
    "s-first1": {
      hash: fsHash( aFirst ), status: "retired", algorithmVersion: 2
    },
    "s-second": {
      hash: fsHash( aSecond ), status: "retired", algorithmVersion: 2
    }
  }};
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, sFile ), JSON.stringify( aLedger ));

  const fRename = jest.spyOn( fs, "renameSync" );
  const aResult = fzRestoreRetiredSpecificationRecords(
    sDirRoot, { vaMarker: [ aFirst, aSecond ] }, aLedger,
    [ "s-first1", "s-second" ]
  );
  expect( fRename ).toHaveBeenCalledTimes( 1 );
  fRename.mockRestore();

  expect( aResult ).toEqual({
    vaRestoredIds: [ "s-first1", "s-second" ], vaProblems: []
  });
  expect( JSON.parse( fs.readFileSync(
    path.join( sDirRoot, sFile ), "utf8"
  ))).toEqual({ version: 2, statements: {
    "s-first1": { ...aLedger.statements[ "s-first1" ], status: "active" },
    "s-second": { ...aLedger.statements[ "s-second" ], status: "active" }
  }});
});
