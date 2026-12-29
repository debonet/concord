"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faIncrementalState, faAffected } = require(
  "../scripts/incremental-validation.js"
);
const { fzMain, fzChanged, fsChangedReport } = require(
  "../scripts/validate-command.js"
);
const { fbAffectedValidationLine } = require( "../scripts/validate.js" );
const { faCheckpointRead } = require(
  "../scripts/successful-evidence-checkpoint.js"
);
const sTmp = path.join( __dirname, "../../../tmp" );

const fModel = ( sText = "Before.\n", bFile = true ) => ({
  vaSpecParsed: bFile ? [{ sPath: "spec/a.md", sText }] : [],
  vaTestParsed: [], vaCode: [],
  vaMarker: bFile ? [{ sType: "s", sId: "s-abc123", sPath: "spec/a.md" }] : [],
  vaCallTest: [], aLines: { vaImplements: [], vaTestedBy: [] }
});

const fReader = ( sRoot ) => {
  const aSourceFile = { sPath: "spec/a.md", nSize: "9", sMtimeNs: "1" };
  return {
    sDirRoot: sRoot,
    aConfig: { dirs_specs: [ "spec" ] },
    aParseCache: { sPath: path.join( sRoot, ".git/concord/cache" ),
      sFingerprint: "parser-fingerprint" },
    fvaSpec: () => [ aSourceFile ],
    fvaTest: () => [],
    faFilesRead: () => ({ vaGuided: [] }),
    aSourceFile
  };
};

// @proves s-go6glv
// @proves s-bjdptb
// @proves s-00apys
// @proves s-apekh3
// @proves s-v6h2kn
// @proves s-a3j8wf
// @proves s-t4c8mx
// @proves s-g9w2rv
// @proves s-0qzdtr
// @proves s-6j6qbn
// @proves s-j1y46h
// @proves s-5th05m
/* {#ut-twqw37} */ test( "builds a fallback snapshot, then reuses it for a changed file", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-incremental-" ));
  try{
    fs.mkdirSync( path.join( sRoot, "spec" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, "spec/a.md" ), "Source stays exact.\n" );
    const aReader = fReader( sRoot );
    const aFirst = faIncrementalState( aReader, fModel(), [ "s-abc123" ] );
    assert.strictEqual( aFirst.sFallback, "relationship index absent or incompatible" );
    assert.deepStrictEqual( aFirst.vaPath, [ "spec/a.md" ] );
    aReader.aSourceFile.nSize = "8";
    aReader.aSourceFile.sMtimeNs = "2";
    const aNext = faIncrementalState( aReader, fModel( "After.\n" ), [
      "#s-abc123", "spec/a.md"
    ] );
    assert.strictEqual( aNext.sFallback, null );
    assert.ok( aNext.vaAffected.includes( "#s-abc123" ));
    assert.deepStrictEqual( aNext.vaChangedTag, [ "#s-abc123" ] );
    assert.deepStrictEqual( aNext.vaDeletedTag, [] );
    assert.strictEqual( fs.readFileSync( path.join( sRoot, "spec/a.md" ), "utf8" ),
      "Source stays exact.\n" );

    const aMissingMetadataReader = fReader( sRoot );
    aMissingMetadataReader.aParseCache.sPath += "-missing-metadata";
    faIncrementalState( aMissingMetadataReader, fModel(), [ "spec/a.md" ] );
    aMissingMetadataReader.aSourceFile.nSize = undefined;
    const aMissingMetadata = faIncrementalState(
      aMissingMetadataReader, fModel(), [ "spec/a.md" ]
    );
    assert.match( aMissingMetadata.sFallback, /source fast-check metadata unavailable/ );
    assert.ok( aMissingMetadata.vaAffected.includes( "#s-abc123" ));

    const aSidecarReader = fReader( sRoot );
    aSidecarReader.aParseCache.sPath += "-sidecar";
    aSidecarReader.aSourceFile.bSide = true;
    aSidecarReader.aSourceFile.sPathSidecar = "spec/a.md.concord";
    const aSidecarModel = fModel();
    aSidecarModel.vaSourceFastCheck = [ aSidecarReader.aSourceFile ];
    faIncrementalState( aSidecarReader, aSidecarModel, [ "spec/a.md" ] );
    fs.writeFileSync( path.join( sRoot, "spec/a.md.concord" ), "# sidecar appears\n" );
    const aSidecarChanged = faIncrementalState(
      aSidecarReader, aSidecarModel, [ "spec/a.md" ]
    );
    assert.ok( aSidecarChanged.vaChangedTag.includes( "#s-abc123" ));
    assert.deepStrictEqual( faAffected({
      edges: [[ "#im-12345678", "#s-abc123" ],
        [ "#im-12345678", "#ut-abcdef" ],
        [ "#ut-abcdef", "#s-abc123" ]],
      records: { "#s-abc123": "old", "#im-12345678": "same",
        "#ut-abcdef": "same" }
    }, {
      edges: [[ "#im-12345678", "#s-abc123" ],
        [ "#im-12345678", "#ut-abcdef" ],
        [ "#ut-abcdef", "#s-abc123" ]],
      records: { "#s-abc123": "new", "#im-12345678": "same",
        "#ut-abcdef": "same" }
    }, [], [ "#s-abc123" ], new Set([ "#s-abc123" ])), [
      "#im-12345678", "#s-abc123", "#ut-abcdef"
    ] );
    const aMotiveChain = { edges: [
      [ "file:intent/request.md", "#m-abc123" ],
      [ "#s-abc123", "#m-abc123" ],
      [ "#im-12345678", "#s-abc123" ],
      [ "#im-12345678", "#ut-abcdef" ]
    ], records: { "#m-abc123": "same", "#s-abc123": "same",
      "#im-12345678": "same", "#ut-abcdef": "same" } };
    assert.deepStrictEqual( faAffected( aMotiveChain, aMotiveChain,
      [ "intent/request.md" ], [], new Set()), [
      "#im-12345678", "#m-abc123", "#s-abc123", "#ut-abcdef"
    ] );
    const aRootReader = fReader( sRoot );
    aRootReader.aParseCache.sPath += "-root";
    const aRootModel = fModel();
    aRootModel.vaMarker.push({ sType: "m", sId: "m-abc123", sPath: "spec/a.md" });
    aRootModel.aRootRefs = {
      vaList: [{ sReason: null, aMarker: { sId: "s-abc123" }, vaRef: [
        { sReason: null, aTarget: { sId: "m-abc123" } }
      ] }], vaInclusion: []
    };
    faIncrementalState( aRootReader, aRootModel, [ "spec/a.md" ] );
    const aRootWalk = faIncrementalState(
      aRootReader, aRootModel, [ "#m-abc123" ]
    );
    assert.deepStrictEqual( aRootWalk.vaAffected,
      [ "#m-abc123", "#s-abc123" ] );

  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-j6p4r8
/* {#ut-y5g6o1} */ test( "snapshot persistence failure falls back across the complete in-memory index", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-incremental-persist-failure-" ));
  try{
    const aReader = fReader( sRoot );
    const aSecondSource = { sPath: "spec/b.md", nSize: "8", sMtimeNs: "1" };
    aReader.fvaSpec = () => [ aReader.aSourceFile, aSecondSource ];
    const aModel = fModel();
    aModel.vaSpecParsed.push({ sPath: "spec/b.md", sText: "Other source.\n" });
    aModel.vaMarker.push({ sType: "s", sId: "s-def456", sPath: "spec/b.md" });
    aReader.aParseCache.sPath = path.join( sRoot, "blocked-cache" );
    fs.writeFileSync( aReader.aParseCache.sPath, "cache path is a file" );

    const aPersistenceFallback = faIncrementalState(
      aReader, aModel, [ "spec/a.md" ]
    );
    assert.strictEqual( aPersistenceFallback.sFallback,
      "relationship index cache could not be persisted" );
    assert.deepStrictEqual( aPersistenceFallback.vaAffected,
      [ "#s-abc123", "#s-def456" ] );
    assert.deepStrictEqual( Object.keys( aPersistenceFallback.aCurrent.records )
      .filter(( sId ) => !sId.startsWith( "file:" )).sort(),
    aPersistenceFallback.vaAffected );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-go6glv
// @proves s-6j6qbn
/* {#ut-xc41bv} */ test( "snapshots implementation, specification, and test relationships", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-incremental-graph-" ));
  try{
    const aReader = fReader( sRoot );
    const aModel = fModel();
    aModel.vaCode = [{ sPath: "src/service.js", sText: "export const value = 1;\n" }];
    aModel.vaTestParsed = [
      { sPath: "test/service.test.js", sText: "test body\n" },
      { sPath: "test/reading.integration.test.js", sText: "integration test\n" }
    ];
    aModel.vaSourceFastCheck = [
      { sPath: "spec/a.md", nSize: "9", sMtimeNs: "1" },
      { sPath: "src/service.js", nSize: "25", sMtimeNs: "1" },
      { sPath: "test/service.test.js", nSize: "10", sMtimeNs: "1" },
      { sPath: "test/reading.integration.test.js", nSize: "17", sMtimeNs: "1" }
    ];
    aModel.aLines.vaImplements = [{
      sReason: null, sPath: "src/service.js", sId: "s-abc123",
      sImplementationId: "12345678", nSourceStartLine: 1, nSourceEndLine: 3
    }];
    aModel.aLines.vaTestedBy = [{
      sReason: null, sPath: "src/service.js", sTestUnitId: "ut-abcdef",
      sTestKind: "unit", sTestPath: "test/service.test.js",
      nSourceStartLine: 1, nSourceEndLine: 3
    }, {
      sReason: null, sPath: "src/service.js", sTestUnitId: "it-abcdef",
      sTestKind: "integration", sTestPath: "test/reading.integration.test.js",
      nSourceStartLine: 1, nSourceEndLine: 3
    }];
    aModel.aRootRefs = {
      vaList: [{ sReason: null, aMarker: { sId: "s-abc123" }, vaRef: [{
        sReason: null, aTarget: { sId: "m-def456" }
      }] }],
      vaInclusion: [{ sReason: null, aMarker: { sId: "s-abc123" },
        aTarget: { sId: "s-def456" } }]
    };
    aModel.vaSupersession = [{ sOld: "s-abc123", sNew: "s-def456" }];
    aModel.vaCallTest = [{
      sUnitId: "ut-abcdef", sPath: "test/service.test.js",
      vaStmtLinked: [{ sId: "s-abc123" }]
    }, {
      sUnitId: "it-abcdef", sTestKind: "integration",
      sPath: "test/reading.integration.test.js",
      vaStmtLinked: [{ sId: "s-abc123" }]
    }];

    const sModuleMapPath = path.join( sRoot, ".concord/module-map.json" );
    fs.mkdirSync( path.dirname( sModuleMapPath ), { recursive: true });
    fs.writeFileSync( sModuleMapPath, JSON.stringify({
      schema_version: 2,
      modules: [
        { id: "module-aaaaaaaaaaaaaaaa", directory: "src",
          dependencies: [ "module-bbbbbbbbbbbbbbbb" ] },
        { id: "module-bbbbbbbbbbbbbbbb", directory: "test", dependencies: [] }
      ],
      retired_modules: []
    }) );

    faIncrementalState( aReader, aModel, [ "src/service.js" ] );
    const aSnapshot = JSON.parse( fs.readFileSync( path.join(
      aReader.aParseCache.sPath, "validation-index.json"
    ), "utf8" ));
    expect( aSnapshot.edges ).toEqual(expect.arrayContaining([
      [ "file:src/service.js", "#im-12345678" ],
      [ "#im-12345678", "#s-abc123" ],
      [ "#im-12345678", "#ut-abcdef" ],
      [ "#im-12345678", "#it-abcdef" ],
      [ "file:test/service.test.js", "#ut-abcdef" ],
      [ "file:test/reading.integration.test.js", "#it-abcdef" ],
      [ "#ut-abcdef", "#s-abc123" ],
      [ "#s-abc123", "#m-def456" ],
      [ "#s-abc123", "#s-def456" ],
      [ "module:module-aaaaaaaaaaaaaaaa", "module:module-bbbbbbbbbbbbbbbb" ],
      [ "file:src/service.js", "module:module-aaaaaaaaaaaaaaaa" ],
      [ "file:test/service.test.js", "module:module-bbbbbbbbbbbbbbbb" ]
    ]));
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-axxvxq
// @proves s-hgg5s9
// @proves s-6lt364
// @proves s-q2ics7
// @proves s-apekh3
/* {#ut-vapkxb} */ test( "rejects unresolved and ambiguous tags and unsafe paths", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-incremental-" ));
  try{
    const aReader = fReader( sRoot );
    const aModel = fModel();
    aModel.vaMarker.push({ sType: "s", sId: "s-abc123", sPath: "spec/b.md" });
    aModel.vaSpecParsed.push({ sPath: "spec/b.md", sText: "Other.\n" });
    aReader.fvaSpec = () => [ aReader.aSourceFile,
      { sPath: "spec/b.md", nSize: "9", sMtimeNs: "1" } ];
    const aAmbiguous = faIncrementalState( aReader, aModel, [ "#s-abc123" ] );
    assert.match( aAmbiguous.vaProblem[ 0 ], /ambiguous tag/ );
    const aUnknown = faIncrementalState( aReader, aModel, [ "#s-missing" ] );
    assert.match( aUnknown.vaProblem[ 0 ], /unknown tag/ );
    const aUnsafe = faIncrementalState( aReader, aModel, [ "../outside.js" ] );
    assert.match( aUnsafe.vaProblem[ 0 ], /invalid project-relative path/ );
    const aAbsolute = faIncrementalState( aReader, aModel, [ "/outside.js" ] );
    assert.match( aAbsolute.vaProblem[ 0 ], /invalid project-relative path/ );
    const aUnknownFile = faIncrementalState( aReader, aModel, [ "spec/missing.md" ] );
    assert.match( aUnknownFile.vaProblem[ 0 ], /unknown project file spec\/missing\.md/ );
    const aConfigReader = fReader( sRoot );
    faIncrementalState( aConfigReader, fModel(), [ "spec/a.md" ] );
    aConfigReader.aConfig.dirs_specs = [ "spec", "other" ];
    const aChangedConfig = faIncrementalState(
      aConfigReader, fModel(), [ "spec/a.md" ]
    );
    assert.match( aChangedConfig.sFallback, /configuration/ );
    const { sModuleMapPath } = require( "../scripts/module-validation.js" );
    const aModuleMapPath = path.join( sRoot, sModuleMapPath );
    fs.mkdirSync( path.dirname( aModuleMapPath ), { recursive: true });
    fs.writeFileSync( aModuleMapPath, JSON.stringify({
      schema_version: 2, modules: [], retired_modules: []
    }) + "\n" );
    const aModuleReader = fReader( sRoot );
    faIncrementalState( aModuleReader, fModel(), [ "spec/a.md" ] );
    fs.writeFileSync( aModuleMapPath, JSON.stringify({
      schema_version: 2,
      modules: [{ id: "module-a", name: "A", directory: "spec" }],
      retired_modules: []
    }) + "\n" );
    const aChangedModuleMap = faIncrementalState(
      aModuleReader, fModel(), [ "spec/a.md" ]
    );
    assert.match( aChangedModuleMap.sFallback, /module map changed/ );
    assert.ok( aChangedModuleMap.vaAffected.includes( "module:module-a" ));

    const aStaleReader = fReader( sRoot );
    const aStaleModel = fModel();
    aStaleModel.vaSpecParsed.push({ sPath: "spec/b.md", sText: "Other.\n" });
    aStaleModel.vaMarker.push({ sType: "s", sId: "s-def456", sPath: "spec/b.md" });
    const aSecondSource = { sPath: "spec/b.md", nSize: "8", sMtimeNs: "1" };
    aStaleReader.fvaSpec = () => [ aStaleReader.aSourceFile, aSecondSource ];
    faIncrementalState( aStaleReader, aStaleModel, [ "spec/a.md" ] );
    aSecondSource.sMtimeNs = "2";
    const aUnrequestedChange = faIncrementalState(
      aStaleReader, aStaleModel, [ "spec/a.md" ]
    );
    assert.match( aUnrequestedChange.sFallback, /unrequested indexed input changed/ );
    const aCorruptReader = fReader( sRoot );
    aCorruptReader.aParseCache.sPath += "-corrupt";
    faIncrementalState( aCorruptReader, fModel(), [ "spec/a.md" ] );
    const aSnapshotPath = path.join( aCorruptReader.aParseCache.sPath,
      "validation-index.json" );
    const aSnapshot = JSON.parse( fs.readFileSync( aSnapshotPath, "utf8" ));
    aSnapshot.edges = [[ "not-a-pair" ]];
    fs.writeFileSync( aSnapshotPath, JSON.stringify( aSnapshot ));
    const aCorruptIndex = faIncrementalState(
      aCorruptReader, fModel(), [ "spec/a.md" ]
    );
    assert.match( aCorruptIndex.sFallback, /absent or incompatible/ );

    const aRecordsReader = fReader( sRoot );
    aRecordsReader.aParseCache.sPath += "-records";
    faIncrementalState( aRecordsReader, fModel(), [ "spec/a.md" ] );
    const sRecordsSnapshotPath = path.join( aRecordsReader.aParseCache.sPath,
      "validation-index.json" );
    const aMalformedRecords = JSON.parse(
      fs.readFileSync( sRecordsSnapshotPath, "utf8" )
    );
    aMalformedRecords.records = [];
    fs.writeFileSync( sRecordsSnapshotPath, JSON.stringify( aMalformedRecords ));
    const aInvalidRecords = faIncrementalState(
      aRecordsReader, fModel(), [ "spec/a.md" ]
    );
    assert.match( aInvalidRecords.sFallback, /absent or incompatible/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-127wfi
// @proves s-0qzdtr
// @proves s-n1onkx
/* {#ut-xc40bv} */ test( "recognizes a previously indexed deleted file", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-incremental-" ));
  try{
    const aReader = fReader( sRoot );
    faIncrementalState( aReader, fModel(), [ "spec/a.md" ] );
    const aDeleted = faIncrementalState( aReader, fModel( "", false ), [ "spec/a.md" ] );
    assert.deepStrictEqual( aDeleted.vaProblem, [] );
    assert.strictEqual( aDeleted.sFallback, null );
    assert.deepStrictEqual( aDeleted.vaPath, [ "spec/a.md" ] );
    assert.deepStrictEqual( aDeleted.vaDeletedTag, [ "#s-abc123" ] );

    const aTagReader = fReader( sRoot );
    aTagReader.aParseCache.sPath += "-tag";
    faIncrementalState( aTagReader, fModel(), [ "spec/a.md" ] );
    const aDeletedTag = faIncrementalState(
      aTagReader, fModel( "", false ), [ "#s-abc123" ]
    );
    assert.deepStrictEqual( aDeletedTag.vaProblem, [] );
    assert.deepStrictEqual( aDeletedTag.vaPath, [ "spec/a.md" ] );
    assert.deepStrictEqual( aDeletedTag.vaDeletedTag, [ "#s-abc123" ] );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-n1onkx
// @proves s-kfaikz
/* {#ut-hojq9k} */ test( "reports inputs, changes, fallback, and the gate result", () => {
  const sReport = fsChangedReport({
    vaPath: [ "spec/a.md" ],
    vaChangedTag: [ "#s-abc123" ],
    vaDeletedTag: [ "#s-deleted" ],
    vaAffected: [ "#s-abc123", "#im-12345678" ],
    sFallback: "relationship index absent or incompatible"
  }, "Gate: pass\n" );
  assert.match( sReport, /Incremental validation/ );
  assert.match( sReport, /Inputs: spec\/a\.md/ );
  assert.match( sReport, /Changed or added tags: 1: #s-abc123/ );
  assert.match( sReport, /Deleted tags: 1: #s-deleted/ );
  assert.match( sReport, /Affected indexed artifacts: 2: #s-abc123, #im-12345678/ );
  assert.match( sReport, /Fallback: full validation index rebuilt/ );
  assert.match( sReport, /Gate: pass/ );
  const sBounded = fsChangedReport({
    vaPath: [], vaChangedTag: [], vaDeletedTag: [],
    vaAffected: Array.from({ length: 31 }, ( _, n ) => `#s-${n}` ),
    sFallback: null
  });
  assert.match( sBounded, /Affected indexed artifacts: 31 \(first 30:/ );
  assert.match( sBounded, /1 more\)/ );
  const sNoBaseline = fsChangedReport({
    vaPath: [ "spec/a.md" ], vaChangedTag: [ "#s-abc123" ],
    vaDeletedTag: [], vaAffected: [ "#s-abc123" ], bNoBaseline: true,
    sFallback: "relationship index absent or incompatible"
  });
  assert.match( sNoBaseline, /Changed or added tags: unavailable/ );
  assert.match( sNoBaseline, /Deleted tags: unavailable/ );
});

// @proves s-f0qtd0
/* {#ut-a6osaf} */ test( "validation reports changed and deleted tags and fallback", () => {
  const sReport = fsChangedReport({
    vaPath: [ "spec/a.md" ], vaChangedTag: [ "#s-abc123" ],
    vaDeletedTag: [ "#s-deleted" ], vaAffected: [ "#s-abc123" ],
    sFallback: "relationship index absent"
  }, "Gate: pass\n" );
  assert.match( sReport, /Inputs: spec\/a\.md/u );
  assert.match( sReport, /Changed or added tags: 1: #s-abc123/u );
  assert.match( sReport, /Deleted tags: 1: #s-deleted/u );
  assert.match( sReport, /Fallback: full validation index rebuilt/u );
  assert.match( sReport, /Gate: pass/u );
});

// @proves s-2cf8vn
/* {#ut-qup30a} */ test( "a completed full gate clears dirty work whether it passes or refuses", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-full-clears-dirty-" ));
  fs.mkdirSync( path.join( sRoot, "spec" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "spec/a.md" ), "spec content\n" );
  fs.writeFileSync( path.join( sRoot, "spec/a.md.concord" ), "directive\n" );
  fs.writeFileSync( path.join( sRoot, "concord.json" ), "{}\n" );
  fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ), "{}\n" );
  fs.writeFileSync( path.join( sRoot, ".concord/specification-hashes.json" ), "{}\n" );
  fs.writeFileSync( path.join( sRoot, ".concord/motive-hashes.json" ), "{}\n" );
  let cCleared = 0;
  const aContext = { sProblem: null,
    reader: { aConfig: { dirs_specs: [ "spec" ], dirs_intents: [],
      dirs_guidance: [], vsDirRead: [ "." ], vsDirTest: [ "test" ],
      aCoverage: { vsDirSource: [ "src" ] } }},
    aModel: {
      vaSourceFastCheck: [{ sPath: "spec/a.md",
        sPathSidecar: "spec/a.md.concord" }],
      vaMarker: [{ sId: "s-abc123" }],
      vaCallTest: [{ sUnitId: "ut-bbbbbb", sTestKind: "unit" }],
      vaImplements: [{ sImplementationId: "cccccccc" }]
    }};
  const aDeps = {
    faContextModel: () => aContext,
    fzGate: () => 0,
    faCheckFreshness: () => ({ bReusable: false,
      sReason: "no compatible successful checkpoint", vaChangedPath: [] }),
    faReadDirty: () => ({ sProblem: null, vaPath: [], vaTag: [] }),
    fClearDirty: () => { cCleared++; return null; }
  };
  try{
    assert.strictEqual( fzMain([ "--full" ], sRoot, () => {}, () => {}, aDeps ), 0 );
    const aCheckpoint = faCheckpointRead( sRoot, "validate" );
    expect( aCheckpoint.vaArtifact ).toEqual([
      "#im-cccccccc", "#s-abc123", "#ut-bbbbbb"
    ]);
    expect( aCheckpoint.vaInput.map(( a ) => a.sPath )).toEqual(
      expect.arrayContaining([ "spec/a.md", "spec/a.md.concord", "concord.json",
        ".concord/module-map.json", ".concord/specification-hashes.json",
        ".concord/motive-hashes.json" ])
    );
    assert.strictEqual( fzMain([], sRoot, () => {}, () => {}, aDeps ), 0 );
    assert.strictEqual( cCleared, 2 );
    assert.strictEqual( fzMain([ "--full" ], sRoot, () => {}, () => {}, {
      ...aDeps, fzGate: () => 1
    }), 1 );
    assert.strictEqual( cCleared, 3 );
    let sClearError = "";
    expect( fzMain([ "--full" ], sRoot, () => {},
      ( s ) => { sClearError += s; }, {
        ...aDeps, fClearDirty: () => "cannot clear queue"
      })).toBe( 1 );
    expect( sClearError ).toMatch(
      /full validation completed but the dirty worklist could not be cleared: cannot clear queue/u
    );
    let sContextError = "";
    expect( fzMain([ "--full" ], sRoot, () => {},
      ( s ) => { sContextError += s; }, {
        ...aDeps, faContextModel: () => ({ sProblem: "invalid project index" })
      })).toBe( 2 );
    expect( sContextError ).toContain( "invalid project index" );
  } finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-r9d7x3
/* {#ut-c2v7m9} */ test( "validation checkpoints omit broad read roots but include source roots", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-validation-roots-" ));
  fs.mkdirSync( path.join( sRoot, "spec" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "spec/a.md" ), "spec content\n" );
  fs.writeFileSync( path.join( sRoot, "concord.json" ), "{}\n" );
  const aContext = {
    sProblem: null,
    reader: { aConfig: { dirs_specs: [ "spec" ], dirs_intents: [ "intent" ],
      dirs_guidance: [ "guidance" ], vsDirRead: [ "." ],
      vsDirTest: [ "test" ], aCoverage: { vsDirSource: [ "src" ] } }},
    aModel: { vaSourceFastCheck: [{ sPath: "spec/a.md" }], vaMarker: [] }
  };
  try{
    expect( fzMain([ "--full" ], sRoot, () => {}, () => {}, {
      faContextModel: () => aContext,
      fzGate: () => 0,
      fClearDirty: () => null
    })).toBe( 0 );
    expect( faCheckpointRead( sRoot, "validate" ).vaRoot ).toEqual([
      "spec", "intent", "guidance", "test", "src"
    ]);
  } finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-6lt364
// @proves s-xhrdsf
/* {#ut-k4n7s2} */ test( "full gate routes changed checkpoint paths into scoped validation", () => {
  const vaChanged = [];
  const nExit = fzMain([], "root", () => {}, () => {}, {
    faReadDirty: () => ({ sProblem: null, vaPath: [], vaTag: [] }),
    faCheckFreshness: () => ({ bReusable: false,
      aPrevious: { sId: "old-checkpoint" },
      vaChangedPath: [ "src/changed.js" ], sReason: "relevant inputs changed" }),
    fzChanged: ( ...vaArg ) => { vaChanged.push( vaArg ); return 0; }
  });
  expect( nExit ).toBe( 0 );
  expect( vaChanged[ 0 ][ 0 ]).toEqual([ "--changed", "src/changed.js" ]);
});

// @proves s-xhrdsf
/* {#ut-wj354d} */ test( "full gate falls back for changed validation metadata", () => {
  const vaChanged = [];
  const vaContext = [];
  const vaGateOptions = [];
  let sError = "";
  const aContext = { sProblem: null,
    reader: { aConfig: { vsPathFileWideExceptions: [] }},
    aModel: { vaMarker: [] }};
  const nExit = fzMain([], "root", () => {}, ( s ) => { sError += s; }, {
    faReadDirty: () => ({ sProblem: null, vaPath: [], vaTag: [] }),
    faCheckFreshness: () => ({ bReusable: false,
      aPrevious: { sId: "old-checkpoint", vaInput: [
        { sPath: ".concord/specification-hashes.json", sKind: "configuration" }
      ]},
      vaChangedPath: [ ".concord/specification-hashes.json" ],
      sReason: "relevant inputs changed" }),
    faContextModel: ( ...vaArg ) => { vaContext.push( vaArg ); return aContext; },
    fzGate: ( _reader, _fWrite, aOptions ) => {
      vaGateOptions.push( aOptions ); return 0;
    },
    fzChanged: ( ...vaArg ) => { vaChanged.push( vaArg ); return 2; },
    fClearDirty: () => null
  });
  expect( nExit ).toBe( 0 );
  expect( vaChanged ).toEqual([]);
  expect( vaContext ).toHaveLength( 1 );
  expect( vaGateOptions[ 0 ].bStrict ).toBe( true );
  expect( sError ).toContain(
    "changed validation metadata cannot be supplied as indexed file roots"
  );
  expect( sError ).toContain( "running full validation" );

  sError = "";
  expect( fzMain([], "root", () => {}, ( s ) => { sError += s; }, {
    faReadDirty: () => ({ sProblem: null, vaPath: [], vaTag: [] }),
    faCheckFreshness: () => ({ bReusable: false,
      aPrevious: { vaInput: [
        { sPath: ".concord/motive-hashes.json", sKind: "configuration" }
      ]},
      vaChangedPath: [ ".concord/motive-hashes.json" ],
      sReason: "relevant inputs changed" }),
    faContextModel: () => ({ sProblem: "cannot rebuild current project index" })
  })).toBe( 2 );
  expect( sError ).toContain( "cannot rebuild current project index" );
});

// @proves s-6lt364
/* {#ut-f8m2s7} */ test( "ordinary validation refuses a malformed dirty worklist", () => {
  let sError = "";
  const nExit = fzMain([], "root", () => {}, ( s ) => { sError += s; }, {
    faReadDirty: () => ({ sProblem: "dirty worklist is malformed",
      vaPath: [], vaTag: [] })
  });
  expect( nExit ).toBe( 1 );
  expect( sError ).toContain( "dirty worklist is malformed" );
});

// @proves s-6lt364
// @proves s-axxvxq
// @proves s-h8x6hl
// @proves s-5th05m
// @proves s-rgsb4s
// @proves s-vilgpl
// @proves s-91lbrr
// @proves s-q5f9da
// @proves s-x8c3qf
/* {#ut-xr6czn} */ test( "runs changed validation and refuses an unsafe context", () => {
  const aContext = { sProblem: null, reader: { aConfig: {} }, aModel: {} };
  const aState = {
    vaProblem: [], vaPath: [ "spec/a.md" ], vaChangedTag: [ "#s-abc123" ],
    vaDeletedTag: [], vaAffected: [ "#s-abc123" ], sFallback: null
  };
  let sOutput = "";
  let sError = "";
  const aDeps = {
    faContextModel: () => aContext,
    faIncrementalState: () => aState,
    fzGate: ( reader, fWrite, aOptions ) => {
      assert.strictEqual( reader, aContext.reader );
      assert.strictEqual( aOptions.aModel, aContext.aModel );
      fWrite( "Gate: pass\n" );
      return 0;
    }
  };
  assert.strictEqual( fzChanged( [ "--changed", "spec/a.md" ], "root",
    ( s ) => { sOutput += s; }, ( s ) => { sError += s; }, aDeps ), 0 );
  assert.match( sOutput, /Incremental validation/ );
  assert.match( sOutput, /Fallback: none/ );
  assert.match( sOutput, /Gate: pass/ );
  assert.strictEqual( sError, "" );

  sOutput = ""; sError = "";
  const nExit = fzChanged( [ "--changed", "spec/a.md" ], "root",
    ( s ) => { sOutput += s; }, ( s ) => { sError += s; }, {
      faContextModel: () => ({ sProblem: "cannot index safely" })
    });
  assert.strictEqual( nExit, 2 );
  assert.match( sError, /cannot index safely/ );

  sOutput = ""; sError = "";
  assert.strictEqual( fzChanged( [ "--changed" ], "root",
    ( s ) => { sOutput += s; }, ( s ) => { sError += s; }, aDeps ), 2 );
  assert.match( sError, /usage: concord validate/ );

  sError = "";
  assert.strictEqual( fzChanged( [ "--changed", "--unsupported" ], "root",
    () => {}, ( s ) => { sError += s; }, aDeps ), 2 );
  assert.match( sError, /usage: concord validate/ );

  sError = "";
  assert.strictEqual( fzChanged( [ "--changed", "bad.js" ], "root",
    () => {}, ( s ) => { sError += s; }, {
      faContextModel: () => aContext,
      faIncrementalState: () => ({ vaProblem: [ "unknown project file bad.js" ] })
    }), 2 );
  assert.match( sError, /validate --changed: unknown project file bad\.js/ );

  let bCleared = false;
  const aDirtyState = { ...aState, vaTag: [ "#m-abc123" ] };
  const aDirtyDeps = {
    ...aDeps,
    faReadDirty: () => ({ sProblem: null, vaPath: [ "intent/request.md" ],
      vaTag: [ "#m-abc123" ] }),
    faIncrementalState: () => aDirtyState,
    faAddDirty: ( sRoot, aQueued ) => ({ sProblem: null, aDirty: aQueued }),
    fClearDirty: () => { bCleared = true; return null; }
  };
  assert.strictEqual( fzChanged([ "--changed", "intent/request.md" ], "root",
    () => {}, () => {}, { ...aDirtyDeps, bConsumeDirty: true }), 0 );
  assert.strictEqual( bCleared, true );
  bCleared = false;
  assert.strictEqual( fzChanged([ "--changed", "intent/request.md" ], "root",
    () => {}, () => {}, { ...aDirtyDeps, bConsumeDirty: true,
      fzGate: () => 1 }), 1 );
  assert.strictEqual( bCleared, false );

  let sDirtyError = "";
  assert.strictEqual( fzChanged([ "--changed", "intent/request.md" ], "root",
    () => {}, ( s ) => { sDirtyError += s; }, {
      ...aDirtyDeps,
      bConsumeDirty: true,
      faReadDirty: () => ({ sProblem: "dirty file is unreadable", vaPath: [], vaTag: [] })
    }), 1 );
  assert.match( sDirtyError, /validate --dirty: dirty file is unreadable/u );

  sDirtyError = "";
  assert.strictEqual( fzChanged([ "--changed", "intent/request.md" ], "root",
    () => {}, ( s ) => { sDirtyError += s; }, {
      ...aDirtyDeps,
      bConsumeDirty: true,
      faAddDirty: () => ({ sProblem: "cannot persist affected roots" })
    }), 1 );
  assert.match( sDirtyError, /unable to persist affected work/u );

  sDirtyError = "";
  assert.strictEqual( fzChanged([ "--changed", "intent/request.md" ], "root",
    () => {}, ( s ) => { sDirtyError += s; }, {
      ...aDirtyDeps,
      bConsumeDirty: true,
      fClearDirty: () => "cannot clear worklist"
    }), 1 );
  assert.match( sDirtyError, /validation passed but the dirty worklist/u );
});

// @proves s-6lt364
// @proves s-dq3q6a
// @proves s-b8v5jt
/* {#ut-q3n7dv} */ test( "dirty validation consumes queued roots and rejects a corrupt queue", () => {
  const vaCalls = [];
  const aDeps = {
    faReadDirty: () => ({ sProblem: null, vaTag: [ "#m-abc123" ],
      vaPath: [ "intent/request.md" ] }),
    fzChanged: ( ...vaArg ) => { vaCalls.push( vaArg ); return 0; }
  };
  assert.strictEqual( fzMain([ "--dirty" ], "root", () => {}, () => {}, aDeps ), 0 );
  assert.deepStrictEqual( vaCalls[ 0 ][ 0 ], [
    "--changed", "#m-abc123", "intent/request.md"
  ]);
  assert.strictEqual( vaCalls[ 0 ][ 4 ].bConsumeDirty, true );

  let sOutput = "";
  assert.strictEqual( fzMain([ "--dirty" ], "root",
    ( s ) => { sOutput += s; }, () => {}, {
      faReadDirty: () => ({ sProblem: null, vaTag: [], vaPath: [] })
    }), 0 );
  assert.strictEqual( sOutput,
    "Dirty incremental validation\nNo dirty inputs are queued.\n" );

  let sError = "";
  assert.strictEqual( fzMain([ "--dirty" ], "root", () => {},
    ( s ) => { sError += s; }, { faReadDirty: () => ({
      sProblem: "dirty worklist is malformed", vaTag: [], vaPath: []
    }) }), 1 );
  assert.match( sError, /dirty worklist is malformed/u );
});

// @proves s-9d72c4
/* {#ut-b3n6q8} */ test( "ordinary validation reports legacy worklist cleanup", () => {
  let sOutput = "";
  const nExit = fzMain([], "root", ( s ) => { sOutput += s; }, () => {}, {
    faReadDirty: () => ({ sProblem: null, vaPath: [], vaTag: [],
      cRemovedLegacy: 3 }),
    faCheckFreshness: () => ({ bReusable: true,
      aPrevious: { sId: "checkpoint", vaArtifact: [] } })
  });
  expect( nExit ).toBe( 0 );
  expect( sOutput ).toContain( "removed 3 legacy internal module graph entries" );
});

// @proves s-t4c8mx
// @proves s-2cf8vn
/* {#ut-8n5m2c} */ test( "dirty validation falls back to full when a queued tag is stale", () => {
  let sOutput = "";
  let bCleared = false;
  const aContext = { sProblem: null,
    reader: { aConfig: { vsPathFileWideExceptions: [] }},
    aModel: { vaMarker: [] }};
  const nExit = fzMain([ "--dirty" ], "root", ( s ) => { sOutput += s; },
    () => {}, {
      faContextModel: () => aContext,
      faReadDirty: () => ({ sProblem: null, vaPath: [], vaTag: [ "#s-j6y8r2" ] }),
      faIncrementalState: () => ({ vaProblem: [ "unknown tag #s-j6y8r2" ] }),
      fzGate: ( _reader, fWrite, aOptions ) => {
        expect( aOptions.aIncrementalState ).toBeUndefined();
        fWrite( "Gate: refused, 1 entry\n" );
        return 1;
      },
      fClearDirty: () => { bCleared = true; return null; }
    });
  expect( nExit ).toBe( 1 );
  expect( bCleared ).toBe( true );
  expect( sOutput ).toContain( "Fallback: full validation (queued roots could not be resolved: "
    + "unknown tag #s-j6y8r2)" );
  expect( sOutput ).toContain( "Gate: refused, 1 entry" );
});

// @proves s-6lt364
/* {#ut-o2egis} */ test( "routes changed validation through the canonical validate command", () => {
  const vaCalls = [];
  const nExit = fzMain( [ "--changed", "#s-abc123", "src/a.js" ], "root",
    () => {}, () => {}, {
      fzChanged: ( ...vaArg ) => { vaCalls.push( vaArg ); return 7; }
    });
  assert.strictEqual( nExit, 7 );
  assert.strictEqual( vaCalls.length, 1 );
  assert.deepStrictEqual( vaCalls[ 0 ].slice( 0, 2 ), [
    [ "--changed", "#s-abc123", "src/a.js" ], "root"
  ]);
});

// @proves s-x8c3qf
/* {#ut-z9v4qm} */ test( "filters incremental findings by affected tags and paths", () => {
  assert.strictEqual( fbAffectedValidationLine( "(33) unrelated.js:2", null ), true );
  assert.strictEqual( fbAffectedValidationLine( "(33) any.js:2", {
    sFallback: "unsafe inputs", vaAffected: []
  }), true );
  const aState = {
    vaPath: [ "src/direct.js" ],
    vaAffected: [ "#s-abc123", "#s-badjson", "#s-recorded" ],
    aCurrent: { records: {
      "#s-recorded": JSON.stringify({ path: "src/from-record.json" }),
      "#s-badjson": "{"
    }}
  };
  assert.strictEqual( fbAffectedValidationLine( "(12) #s-abc123 missing", aState ), true );
  assert.strictEqual( fbAffectedValidationLine( "(33) src/direct.js:3 problem", aState ), true );
  assert.strictEqual( fbAffectedValidationLine(
    "(33) src/from-record.json:8 problem", aState ), true );
  assert.strictEqual( fbAffectedValidationLine( "(33) unrelated.js:2", aState ), false );
  for( const nCode of [ 46, 66, 67 ] ){
    assert.strictEqual( fbAffectedValidationLine( `(${nCode}) global issue`, aState ), true );
  }
});
