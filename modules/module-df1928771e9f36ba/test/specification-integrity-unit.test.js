// @spec modules/module-df1928771e9f36ba/specs/specification-integrity.md
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  fsHash, fsHashVersion1, faSpecificationIntegrity,
  fsHashVersion1WhitespaceFallback, fsHashVersion2WhitespaceFallback,
  faHashVersion2RawSpanCandidates
} = require( "../scripts/specification-integrity.js" );
const { sFile } = require( "../scripts/specification-integrity-writer.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/specification-integrity-unit-" )
);
afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

const faMarker = ( a = {}) => ({
  sType: "s", sId: "s-abc123", sPath: "spec/one.md", nLine: 3,
  sTextRaw: " obligation text\n", sList: "m-aaa111,s-bbb222@1234567",
  sParts: null, sSurface: null, sFor: null, sVia: null,
  bProbe: false, bNotImplemented: false, sSupersededBy: null,
  bMalformed: false, ...a
});
const faModel = ( ...vaMarker ) => ({ vaMarker });
const faRootRefs = ( aMarker, aTarget, sWritten ) => ({
  vaList: [{
    aMarker, bArch: false, sReason: null,
    vaRef: [{ aTarget, sType: "s", sReason: null }]
  }],
  vaInclusion: [{
    aMarker, aTarget, sReason: null,
    nRel: aMarker.sTextRaw.indexOf( sWritten ), sWritten
  }]
});

beforeEach(() => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fs.mkdirSync( sDirRoot, { recursive: true });
});

// @proves s-c987d2
// @proves s-010fd2
// @proves s-d312be
// @proves s-r8c2vn
// @proves s-aq7m4d
// @proves s-r4d8qm
// @proves s-n8p4va
// @proves s-9v2k4f
// @proves s-4c2q9z
/* {#ut-z4p6qa} */ test( "statement integrity hashes normalize location and link hashes", () => {
  const sHash = fsHash( faMarker({ sTextRaw: " obligation text" }));
  expect( fsHash( faMarker({
    sPath: "spec/moved.md", nLine: 99, sTextRaw: " obligation text"
  })) ).toBe( sHash );
  expect( fsHash( faMarker({
    sList: "m-aaa111,s-bbb222@7654321", sTextRaw: " obligation text"
  })) ).toBe( sHash );
  expect( fsHash( faMarker({ sTextRaw: " changed obligation\n" })) ).not.toBe( sHash );
  expect( fsHashVersion2WhitespaceFallback(
    faMarker({ sTextRaw: " obligation text\n\n  \t" })
  )).toBe( sHash );
  expect( faHashVersion2RawSpanCandidates( faMarker({
    sTextRaw: " obligation text"
  }), null, null, " obligation text\n  \t" )).toContain( sHash );
  expect( fsHashVersion2WhitespaceFallback(
    faMarker({ sTextRaw: " changed obligation\n  " })
  )).not.toBe( sHash );
  expect( fsHash( faMarker({ sList: "m-aaa111,s-ccc333@1234567" })) ).not.toBe( sHash );
});

// @proves s-v4n8c2
/* {#ut-kor9ez} */ test( "matches the legacy two-space boundary before a following Markdown list marker", () => {
  const sHash = fsHash( faMarker({ sTextRaw: " obligation text\n  " }));
  expect( faHashVersion2RawSpanCandidates( faMarker({
    sTextRaw: " obligation text"
  }), null, null, " obligation text\n  * " )).toContain( sHash );
  expect( faHashVersion2RawSpanCandidates( faMarker({
    sTextRaw: " obligation text"
  }), null, null, " obligation text\n- " )).toContain( sHash );
});

// @proves s-r4d8qm
// @proves s-n8p4va
// @proves s-4c2q9z
// @proves s-q3c7wx
/* {#ut-yxbjv5} */ test( "migrates both legacy statement records with terminal whitespace only", () => {
  const aNpm = faMarker({
    sId: "s-nur3h4",
    sTextRaw: " The published npm package exposes only the `concord`\n"
      + "  executable; utility files in `bin/` are implementation entry points, not\n"
      + "  separately installed npm commands.\n  \n"
  });
  const aHook = faMarker({
    sId: "s-5r1y67",
    sTextRaw: " Run with no argument, with any other first argument, or with\n"
      + "  any argument after `install` or `check`, it acts on nothing, prints its\n"
      + "  usage line to stderr and exits 2.\n  \n"
  });
  const aLegacy = {
    version: 1,
    statements: {
      "s-nur3h4": { hash: fsHashVersion1({
        ...aNpm, sTextRaw: aNpm.sTextRaw.replace( /\s+$/u, "" )
      }), status: "active" },
      "s-5r1y67": { hash: fsHashVersion1({
        ...aHook, sTextRaw: aHook.sTextRaw.replace( /\s+$/u, "" )
      }), status: "active" }
    }
  };
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, sFile ), JSON.stringify( aLegacy ));

  const aMigrated = faSpecificationIntegrity( sDirRoot,
    faModel( aNpm, aHook ), { bMigrateLegacy: true });

  expect( aMigrated.vaViolation ).toEqual([]);
  expect( aMigrated.aNext.statements[ "s-nur3h4" ].algorithmVersion ).toBe( 2 );
  expect( aMigrated.aNext.statements[ "s-5r1y67" ].algorithmVersion ).toBe( 2 );
  expect( aMigrated.aNext.statements[ "s-nur3h4" ].hash )
    .toBe( fsHash( aNpm ));
  expect( aMigrated.aNext.statements[ "s-5r1y67" ].hash )
    .toBe( fsHash( aHook ));
  expect( fsHashVersion1( aNpm )).not.toBe( fsHashVersion1({
    ...aNpm, sTextRaw: aNpm.sTextRaw.trimEnd()
  }));
  expect( fsHashVersion1WhitespaceFallback( aNpm ))
    .toBe( fsHashVersion1({ ...aNpm, sTextRaw: aNpm.sTextRaw.trimEnd() }));
  expect( fsHash( aNpm )).not.toBe( fsHash({
    ...aNpm, sTextRaw: aNpm.sTextRaw.trimEnd()
  }));
});

// @proves s-r4d8qm
// @proves s-q3c7wx
/* {#ut-9j0i3s} */ test( "accepts an exact raw v1 hash before considering whitespace normalization", () => {
  const aMarker = faMarker({
    sId: "s-raw001", sTextRaw: "legacy wording \n \t"
  });
  const sHashRaw = fsHashVersion1( aMarker );
  expect( sHashRaw ).not.toBe( fsHashVersion1WhitespaceFallback( aMarker ));
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, sFile ), JSON.stringify({
    version: 1,
    statements: {
      "s-raw001": { hash: sHashRaw, status: "active" }
    }
  }), "utf8" );

  const aMigrated = faSpecificationIntegrity( sDirRoot,
    faModel( aMarker ), { bMigrateLegacy: true });

  expect( aMigrated.vaViolation ).toEqual([]);
  expect( aMigrated.aNext.statements[ "s-raw001" ].algorithmVersion ).toBe( 2 );
});

// @proves s-r8c2vn
// @proves s-aq7m4d
/* {#ut-mlolwv} */ test( "canonicalizes inclusion spelling but hashes the resolved target and requirement text", () => {
  const aTarget = faMarker({ sId: "s-tgt001", sTextRaw: "same target\n" });
  const aOtherTarget = faMarker({ sId: "s-tgt002", sTextRaw: "same target\n" });
  const aTargetPlaceholder = faMarker({ sId: null, sTextRaw: "same target\n" });
  const aPlaceholder = faMarker({
    sId: "s-src001", sTextRaw: "requires {parent} here\n", sList: null
  });
  const aAssigned = faMarker({
    sId: "s-src001", sTextRaw: "requires {s-tgt001} here\n", sList: null
  });
  const aChanged = faMarker({
    sId: "s-src001", sTextRaw: "requires {parent} elsewhere\n", sList: null
  });
  const maAssigned = new Map([[ aTargetPlaceholder, "s-tgt001" ]]);
  const sHash = fsHash(
    aPlaceholder, faRootRefs( aPlaceholder, aTargetPlaceholder, "{parent}" ),
    maAssigned
  );

  expect( fsHash(
    aAssigned, faRootRefs( aAssigned, aTarget, "{s-tgt001}" )
  )).toBe( sHash );
  expect( fsHash(
    aPlaceholder, faRootRefs( aPlaceholder, aOtherTarget, "{parent}" )
  )).not.toBe( sHash );
  expect( fsHash(
    aChanged, faRootRefs( aChanged, aTargetPlaceholder, "{parent}" ),
    maAssigned
  )).not.toBe( sHash );
});

// @proves s-9v2k4f
/* {#ut-ws2fa1} */ test( "validation tolerates only terminal separator whitespace on v2 records", () => {
  const aOriginal = faMarker({ sTextRaw: " obligation text\n  " });
  const aMoved = faMarker({
    sTextRaw: " obligation text", nOffset: 0,
    sToken: "{#s-abc123 <m-aaa111}"
  });
  const aLedger = {
    version: 2,
    statements: {
      "s-abc123": {
        hash: fsHash( aOriginal ), status: "active", algorithmVersion: 2
      }
    }
  };
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, sFile ), JSON.stringify( aLedger ));

  const aMovedCheck = faSpecificationIntegrity( sDirRoot, {
    vaMarker: [ aMoved ],
    vaSpecParsed: [{ sPath: aMoved.sPath,
      sText: aMoved.sToken + aMoved.sTextRaw + "\n  " }]
  });
  expect( aMovedCheck.vaViolation ).toEqual([]);
  expect( aMovedCheck.aNext.statements[ "s-abc123" ].hash )
    .toBe( aLedger.statements[ "s-abc123" ].hash );

  const aCacheFileCheck = faSpecificationIntegrity( sDirRoot, {
    vaMarker: [ aMoved ],
    aFiles: { faFile: ( sPath ) => sPath === aMoved.sPath ? {
      sPath, sText: aMoved.sToken + aMoved.sTextRaw + "\n  "
    } : null }
  });
  expect( aCacheFileCheck.vaViolation ).toEqual([]);
  expect( aCacheFileCheck.aNext.statements[ "s-abc123" ].hash )
    .toBe( aLedger.statements[ "s-abc123" ].hash );

  const aEditedMarker = { ...aMoved, sTextRaw: " changed obligation" };
  const aEdited = faSpecificationIntegrity( sDirRoot, {
    vaMarker: [ aEditedMarker ],
    vaSpecParsed: [{ sPath: aEditedMarker.sPath,
      sText: aEditedMarker.sToken + aEditedMarker.sTextRaw + "\n  " }]
  });
  expect( aEdited.vaViolation.map(( aProblem ) => aProblem.sProblem ))
    .toContain( "immutable specification #s-abc123 has changed; remove it and author a replacement with a new id" );
});

// @proves s-xu3ma9
// @proves s-zd4t1n
// @proves s-q3c7wx
// @proves s-t8m5qd
// @proves s-m4f9wx
/* {#ut-wdknqt} */ test( "migrates an unchanged version-1 record to canonical v2 and preserves motive hashes", () => {
  const aTarget = faMarker({ sId: null, sTextRaw: "same target\n" });
  const aSource = faMarker({
    sId: "s-src002",
    sTextRaw: "requires {parent} here\n",
    sList: "s-?parent,m-mot001"
  });
  const aRefs = faRootRefs( aSource, aTarget, "{parent}" );
  aRefs.vaList[ 0 ].vaRef.push({
    sType: "m", sRef: "m-mot001", sReason: null,
    aTarget: faMarker({ sType: "m", sId: "m-mot001" })
  });
  const maAssigned = new Map([[ aTarget, "s-tgt001" ]]);
  const aLegacy = {
    version: 1,
    statements: {
      "s-src002": { hash: fsHashVersion1( aSource ), status: "active" },
      "s-old001": { hash: "a".repeat( 64 ), status: "retired" }
    }
  };
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  fs.writeFileSync(
    path.join( sDirRoot, sFile ), JSON.stringify( aLegacy ), "utf8"
  );

  const aMigrated = faSpecificationIntegrity( sDirRoot, {
    vaMarker: [ aSource ], aRootRefs: aRefs
  }, { maAssignedId: maAssigned, bMigrateLegacy: true });

  expect( aMigrated.vaViolation ).toEqual([]);
  expect( aMigrated.aNext.version ).toBe( 2 );
  expect( aMigrated.aNext.statements[ "s-src002" ] ).toEqual({
    hash: fsHash( aSource, aRefs, maAssigned ),
    status: "active",
    algorithmVersion: 2
  });
  expect( aMigrated.aNext.statements[ "s-old001" ] ).toEqual({
    hash: "a".repeat( 64 ), status: "retired", algorithmVersion: 1
  });
  expect( aMigrated.aNext.statements[ "s-src002" ].hash )
    .not.toBe( fsHash( aSource ));
  const aChangedMotiveRoot = {
    ...aRefs,
    vaList: [{
      ...aRefs.vaList[ 0 ],
      vaRef: aRefs.vaList[ 0 ].vaRef.concat({
        sType: "m", sRef: "m-mot001", sReason: null,
        aTarget: faMarker({ sType: "m", sId: "m-mot001" })
      })
    }]
  };
  expect( fsHash( aSource, aChangedMotiveRoot, maAssigned ))
    .not.toBe( aMigrated.aNext.statements[ "s-src002" ].hash );
});

// @proves s-v3c8nj
/* {#ut-7cc9y1} */ test( "refuses a changed version-1 statement without writing the ledger", () => {
  const aOriginal = faMarker({ sId: "s-old002", sTextRaw: "original\n" });
  const aChanged = faMarker({ sId: "s-old002", sTextRaw: "changed\n" });
  const aLegacy = {
    version: 1,
    statements: {
      "s-old002": { hash: fsHashVersion1( aOriginal ), status: "active" }
    }
  };
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  const sLedger = path.join( sDirRoot, sFile );
  const sOriginalLedger = JSON.stringify( aLegacy );
  fs.writeFileSync( sLedger, sOriginalLedger, "utf8" );

  const aMigrated = faSpecificationIntegrity( sDirRoot,
    faModel( aChanged ), { bMigrateLegacy: true });

  expect( aMigrated.vaViolation[ 0 ].sProblem )
    .toContain( "immutable specification #s-old002" );
  expect( fs.readFileSync( sLedger, "utf8" )).toBe( sOriginalLedger );
});

// @proves s-v3c8nj
/* {#ut-mgq7uv} */ test.each([
  [ "root", ( aMarker ) => ({
    ...aMarker, sList: "m-ccc333,s-bbb222@1234567"
  })],
  [ "flag", ( aMarker ) => ({ ...aMarker, sSurface: "web" })]
])( "refuses a version-1 %s change", ( sChange, faChange ) => {
  const aOriginal = faMarker({ sId: "s-old003", sTextRaw: "original\n" });
  const aLegacy = {
    version: 1,
    statements: {
      "s-old003": { hash: fsHashVersion1( aOriginal ), status: "active" }
    }
  };
  fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
  const sLedger = path.join( sDirRoot, sFile );
  const sOriginalLedger = JSON.stringify( aLegacy );
  fs.writeFileSync( sLedger, sOriginalLedger, "utf8" );

  const aMigrated = faSpecificationIntegrity( sDirRoot,
    faModel( faChange( aOriginal )), { bMigrateLegacy: true });

  expect( aMigrated.vaViolation[ 0 ].sProblem )
    .toContain( "immutable specification #s-old003" );
  expect( fs.readFileSync( sLedger, "utf8" )).toBe( sOriginalLedger );
});

// @proves s-e1w4a9
// @proves s-2130ed
// @proves s-813df2
// @proves s-72ad21
// @proves s-k7b2mt
// @proves s-89075f
// @proves s-49e640
// @proves s-31ec08
// @proves s-6518fa
// @proves s-p6ho61
// @proves s-8cqm52
// @proves s-zd4t1n
// @proves s-p5n8w2
// @proves s-k3m7q9
/* {#ut-b72ydh} */ test( "integrity analysis records new ids, detects edits, and retires deleted ids", () => {
  const aBaseline = faSpecificationIntegrity( sDirRoot, faModel( faMarker() ));
  expect( aBaseline.vaProblem[ 0 ].sProblem ).toContain( "run concord remap" );
  expect( aBaseline.vaViolation ).toEqual([]);
  expect( aBaseline.aNext.statements[ "s-abc123" ].status ).toBe( "active" );
  expect( aBaseline.aNext.statements[ "s-abc123" ].hash ).toMatch( /^[0-9a-f]{64}$/ );
  expect( aBaseline.aNext.version ).toBe( 2 );
  expect( aBaseline.aNext.statements[ "s-abc123" ].algorithmVersion ).toBe( 2 );

  fs.mkdirSync( path.dirname( aBaseline.sPath ), { recursive: true });
  fs.writeFileSync( aBaseline.sPath, JSON.stringify( aBaseline.aNext ), "utf8" );
  const aMove = faSpecificationIntegrity( sDirRoot, faModel(
    faMarker({ sPath: "spec/moved.md", nLine: 99 })
  ));
  expect( aMove.vaProblem ).toEqual([]);
  expect( aMove.vaViolation ).toEqual([]);
  expect( aMove.aNext.statements[ "s-abc123" ] )
    .toEqual( aBaseline.aNext.statements[ "s-abc123" ] );

  const sLedgerBeforeEdit = fs.readFileSync( aBaseline.sPath, "utf8" );
  const vaInPlaceEdits = [
    faMarker({ sTextRaw: " changed obligation\n" }),
    faMarker({ sList: "m-ccc333,s-bbb222@1234567" }),
    faMarker({ sSurface: "web" })
  ];
  vaInPlaceEdits.forEach(( aEdited ) => {
    const aEdit = faSpecificationIntegrity( sDirRoot, faModel( aEdited ));
    expect( aEdit.vaViolation[ 0 ].sProblem )
      .toContain( "immutable specification" );
    expect( fs.readFileSync( aBaseline.sPath, "utf8" )).toBe( sLedgerBeforeEdit );
  });

  const aDelete = faSpecificationIntegrity( sDirRoot, faModel());
  expect( aDelete.aNext.statements[ "s-abc123" ].status ).toBe( "retired" );
  fs.writeFileSync( aDelete.sPath, JSON.stringify( aDelete.aNext ), "utf8" );
  const aReuse = faSpecificationIntegrity( sDirRoot, faModel( faMarker() ));
  expect( aReuse.vaViolation[ 0 ].sProblem ).toContain( "may not be reused" );

  const aReplacement = faSpecificationIntegrity( sDirRoot, faModel(
    faMarker({ sId: "s-new123", sTextRaw: "replacement obligation\n" })
  ));
  expect( aReplacement.vaViolation ).toEqual([]);
  expect( aReplacement.aNext.statements[ "s-abc123" ].status ).toBe( "retired" );
  expect( aReplacement.aNext.statements[ "s-new123" ].status ).toBe( "active" );

  const aInvalidRecord = { version: 2, statements: {} };
  const vaInvalidRecord = [
    { status: "unknown", hash: "a".repeat( 64 ), algorithmVersion: 2 },
    { status: "active", hash: "not-a-hash", algorithmVersion: 2 },
    { status: "active", hash: "a".repeat( 64 ), algorithmVersion: 3 }
  ];
  vaInvalidRecord.forEach(( aRecord ) => {
    aInvalidRecord.statements[ "s-abc123" ] = aRecord;
    const sBefore = JSON.stringify( aInvalidRecord );
    fs.writeFileSync( aBaseline.sPath, sBefore, "utf8" );
    const aInvalid = faSpecificationIntegrity(
      sDirRoot, faModel( faMarker())
    );
    expect( aInvalid.vaViolation ).not.toEqual([]);
    expect( aInvalid.vaViolation ).toEqual(expect.arrayContaining([
      expect.objectContaining({
        sProblem: expect.stringContaining(
          "invalid specification integrity record for #s-abc123"
        )
      })
    ]));
    expect( fs.readFileSync( aBaseline.sPath, "utf8" )).toBe( sBefore );
  });

  for( const sCorruptLedger of [
    "not JSON",
    JSON.stringify({ version: 3, statements: {} }),
    JSON.stringify({ version: 2, statements: [] })
  ]){
    fs.writeFileSync( aBaseline.sPath, sCorruptLedger, "utf8" );
    const aCorrupt = faSpecificationIntegrity(
      sDirRoot, faModel( faMarker())
    );
    expect( aCorrupt.sPath ).toBe( aBaseline.sPath );
    expect( aCorrupt.aLedger ).toBeNull();
    expect( aCorrupt.vaProblem ).not.toEqual([]);
    expect( aCorrupt.sProblem ).toBeTruthy();
  }
});
