"use strict";

const assert = require( "assert" );
const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const { faRecommendations, faState, faReadDecisions, fzWriteDecision, fvaGateEntry,
  faModules, faModuleReport, faProposedChanges, faReadModuleNames,
  faModuleNamesForCurrent, faReadModuleReport } = require(
  "../scripts/modularization.js"
);
const { fzMain, faOptions } = require( "../scripts/modularize.js" );
const { faDependenciesForPath } = require( "../scripts/languages" );

const sRoot = path.join( __dirname, "..", "tmp", "modularization-integration-" + process.pid );
const fModel = ( aOverride = {}) => fAssignTestImplementationIds({
  aLines: {
    vaImplements: [
      { sPath: "src/a.js", sReason: null, sId: "s-a", nSourceStartLine: 10, nSourceEndLine: 20 },
      { sPath: "src/b.js", sReason: null, sId: "s-b", nSourceStartLine: 10, nSourceEndLine: 20 }
    ],
    vaTestedBy: [
      { sPath: "src/a.js", sReason: null, sTestUnitId: "ut-unit01", sTestKind: "unit", nSourceStartLine: 10, nSourceEndLine: 20 },
      { sPath: "src/b.js", sReason: null, sTestUnitId: "ut-unit02", sTestKind: "unit", nSourceStartLine: 10, nSourceEndLine: 20 }
    ]
  },
  vaMarker: [
    { sType: "s", sId: "s-a", sPath: "specs/a.md", bMalformed: false },
    { sType: "s", sId: "s-b", sPath: "specs/b.md", bMalformed: false },
    { sType: "m", sId: "m-deci01", sPath: "intent/modularization.md",
      sText: "Keep this reviewed boundary.", bMalformed: false },
    { sType: "m", sId: "m-repl01", sPath: "intent/modularization.md",
      sText: "Reopen this boundary review.", bMalformed: false }
  ],
  vaSupersession: [],
  aRootRefs: { vaList: [
    { aMarker: { sId: "s-a" }, sReason: null,
      vaRef: [{ aTarget: { sId: "m-a", sType: "m" }, sReason: null }] },
    { aMarker: { sId: "s-b" }, sReason: null,
      vaRef: [{ aTarget: { sId: "m-b", sType: "m" }, sReason: null }] }
  ]},
  vaTestParsed: [
    { sPath: "test/a.test.js", vaCall: [{ sUnitId: "t-a", vaStmtLinked: [{ sId: "s-a" }] }] },
    { sPath: "test/b.test.js", vaCall: [{ sUnitId: "t-b", vaStmtLinked: [{ sId: "s-b" }] }] }
  ],
  vaCode: [],
  ...aOverride
});
const fAssignTestImplementationIds = ( aModel ) => {
  const maId = new Map();
  let nNext = 1;
  aModel.aLines.vaImplements = aModel.aLines.vaImplements.map(( aRef ) => {
    if( typeof aRef.sImplementationId === "string" ){ return aRef; }
    const sKey = JSON.stringify([
      aRef.sPath, aRef.nSourceStartLine, aRef.nSourceEndLine
    ]);
    if( !maId.has( sKey )){
      maId.set( sKey, String( nNext++ ).padStart( 8, "0" ));
    }
    return { ...aRef, sImplementationId: maId.get( sKey ) };
  });
  return aModel;
};
const fBridgeModel = ( vaSpecIdsByGroup, aOptions = {}) => {
  const vaImplementation = [], vaTestedBy = [], vaCode = [];
  const vsSpecId = Array.from( new Set( vaSpecIdsByGroup.flat()));
  vaSpecIdsByGroup.forEach(( vsSpecIdForGroup, nGroup ) => {
    const sPath = `src/${aOptions.sFilePrefix || "group"}-${nGroup + 1}.js`;
    vaImplementation.push( ...vsSpecIdForGroup.map(( sId ) => ({
      sPath, sReason: null, sId, nSourceStartLine: 2, nSourceEndLine: 4
    })));
    ( aOptions.vaTestUnitByGroup?.[ nGroup ] || []).forEach(( sTestUnitId ) => (
      vaTestedBy.push({ sPath, sReason: null, sTestUnitId,
        sTestKind: aOptions.sTestKindByUnit?.[ sTestUnitId ] || "unit",
        nSourceStartLine: 2, nSourceEndLine: 4,
        sTestPath: `test/${sTestUnitId}.test.js` })
    ));
    vaCode.push({
      sPath,
      sText: aOptions.maSourceText?.[ sPath ] || "export const behavior = true;\n"
    });
  });
  return fModel({
    aLines: { vaImplements: vaImplementation, vaTestedBy },
    vaMarker: vsSpecId.map(( sId ) => ({
      sType: "s", sId, sPath: "specs/" + sId + ".md",
      sText: `Specification ${sId}.`, bMalformed: false
    })).concat( fModel().vaMarker.filter(( aMarker ) => aMarker.sType === "m")),
    aRootRefs: { vaList: [] },
    vaTestParsed: [], vaCode
  });
};
const fCandidateModel = ( aOverride = {}) => ({
  ...fBridgeModel([
    [ "s-A", "s-B", "s-C" ], [ "s-A", "s-C" ], [ "s-B", "s-C", "s-D" ],
    [ "s-D", "s-E" ], [ "s-E" ]
  ]),
  ...aOverride
});

beforeEach(() => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.mkdirSync( sRoot, { recursive: true });
});
afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));


// @proves s-l53jq1
// @proves s-rovmjx
// @proves s-dn5cvy
// @proves s-zdhie5
// @proves s-aby0n5
// @proves s-5x8vfx
// @proves s-xaljji
/* {#it-sjrfrh} */ test( "module inference groups shared files and local dependencies deterministically", () => {
  const aModel = fModel({
    aLines: { vaImplements: [
      { sPath: "src/a.js", sReason: null, sId: "s-a", nSourceStartLine: 10, nSourceEndLine: 20 },
      { sPath: "src/b.js", sReason: null, sId: "s-b", nSourceStartLine: 10, nSourceEndLine: 20 }
    ], vaTestedBy: [] },
    vaMarker: fModel().vaMarker.concat([{
      sType: "s", sId: "s-c", sPath: "specs/a.md", bMalformed: false
    }]),
    vaCode: [
      { sPath: "src/a.js", sText: 'import "./helper.js";\n' },
      { sPath: "src/helper.js", sText: "export const helper = true;\n" },
      { sPath: "src/b.js", sText: "export const other = true;\n" }
    ]
  });
  const aModules = faModules( aModel );
  assert.strictEqual( aModules.modules.length, 2 );
  assert.strictEqual(
    new Set( aModules.modules.map(( aModule ) => aModule.color )).size, 2
  );
  const aModuleA = aModules.modules.find(( aModule ) => (
    aModule.specification_ids.includes( "s-a" )
  ));
  assert.match( aModuleA.color, /^hsl\(/ );
  assert.strictEqual( aModuleA.name, null );
  assert.deepStrictEqual( aModuleA.files, [ "src/a.js", "src/helper.js" ]);
  assert.strictEqual( aModules.modules.some(( aModule ) => (
    aModule.specification_ids.includes( "s-b" )
      && aModule.files.includes( "src/a.js" )
  )), false, "a source file belongs to one module" );
  assert.deepStrictEqual( aModules.unassigned_specification_ids, [ "s-c" ]);
  const aNamedModules = faModules( aModel, {
    [ aModuleA.id ]: "Data Access",
    "module-0000000000000000": "Wrong"
  });
  assert.strictEqual(
    aNamedModules.modules.find(( aModule ) => aModule.id === aModuleA.id).name,
    "Data Access"
  );
  assert.strictEqual(
    aNamedModules.modules.some(( aModule ) => aModule.name === "Wrong"), false
  );
  const aMerge = faProposedChanges([{
    id: "mod-aaaaaaaaaaaaaaaa", kind: "merge",
    groups: [
      { path: "src/a.js", paths: [ "src/a.js" ], specification_ids: [ "s-a" ] },
      { path: "src/b.js", paths: [ "src/b.js" ], specification_ids: [ "s-b" ] }
    ], affected_paths: [ "src/a.js", "src/b.js" ]
  }], aModules.modules )[ 0 ];
  assert.strictEqual( aMerge.kind, "merge" );
  assert.strictEqual( aMerge.result_modules.length, 1 );
  assert.strictEqual( aMerge.source_colors.length, 2 );
  const aSplit = faProposedChanges([{
    id: "mod-splitaaaaaaaaaaaa", kind: "specification-split",
    candidate_statements: [{ id: "s-bridge" }],
    split_analysis: { independent_file_partitions: [
      { code_files: [ "src/a.js" ], existing_specification_ids: [ "s-a" ] },
      { code_files: [ "src/b.js" ], existing_specification_ids: [ "s-b" ] }
    ] },
    partitions: [], affected_paths: [ "src/a.js", "src/b.js" ]
  }], aModules.modules )[ 0 ];
  assert.strictEqual( aSplit.kind, "split" );
  assert.strictEqual( aSplit.result_modules.length, 2 );
  assert.deepStrictEqual( aSplit.result_modules.map(( aPart ) => aPart.files ), [
    [ "src/a.js" ], [ "src/b.js" ]
  ]);
  assert.ok( aSplit.result_modules.every(( aPart ) => (
    aPart.implementation_group_ids.every(( sId ) => /^#im-[a-f0-9]{8}$/.test( sId ))
  )));
  assert.ok( aSplit.result_modules.some(( aPart ) => (
    aPart.implementation_group_ids.length > 0
  )));
  const aShifted = structuredClone( aModel );
  aShifted.aLines.vaImplements.forEach(( aRef ) => {
    aRef.nSourceStartLine += 50; aRef.nSourceEndLine += 50;
  });
  assert.deepStrictEqual(
    faModules( aShifted ).modules.map(( aModule ) => aModule.id),
    aModules.modules.map(( aModule ) => aModule.id)
  );
});

// @proves s-kzu5e6
// @proves s-xaljji
// @proves s-24b6lh
// @proves s-hij4vx
// @proves s-m8a5yo
// @proves s-k07am6
// @proves s-owsy86
// @proves s-aoey0z
// @proves s-hwqitc
/* {#it-4qso4h} */ test( "module report fingerprints exclude names and module names survive spec changes", () => {
  const aModel = fModel({
    aLines: { vaImplements: [
      { sPath: "src/a.js", sReason: null, sId: "s-a", nSourceStartLine: 10,
        nSourceEndLine: 20, sImplementationId: "89abcdef" }
    ], vaTestedBy: [] },
    vaCode: [{ sPath: "src/a.js", sText: "export const answer = 42;\n" }]
  });
  const aModule = faModules( aModel ).modules[ 0 ];
  const aPlain = faModuleReport( aModel, [] );
  const aNamed = faModuleReport( aModel, [], { [ aModule.id ]: "Core API" });
  assert.strictEqual( aPlain.schema_version, 2 );
  assert.ok( aPlain.modules[ 0 ].implementation_groups.length );
  assert.strictEqual(
    aPlain.modules[ 0 ].implementation_groups[ 0 ].implementation_id,
    "#im-89abcdef"
  );
  assert.strictEqual( aPlain.graph_fingerprint, aNamed.graph_fingerprint );
  assert.strictEqual( aNamed.modules[ 0 ].name, "Core API" );
  const aRelocatedModel = structuredClone( aModel );
  aRelocatedModel.aLines.vaImplements[ 0 ].sPath = "src/moved.js";
  aRelocatedModel.vaCode[ 0 ].sPath = "src/moved.js";
  const aRelocated = faModules( aRelocatedModel, {
    [ aModule.id ]: "Core API"
  }).modules[ 0 ];
  assert.strictEqual( aRelocated.id, aModule.id );
  assert.strictEqual( aRelocated.composition_id, aModule.composition_id );
  assert.strictEqual( aRelocated.name, "Core API" );
  const aChangedComposition = structuredClone( aModel );
  aChangedComposition.aLines.vaImplements.push({ sPath: "src/a.js",
    sReason: null, sId: "s-b", nSourceStartLine: 10, nSourceEndLine: 20,
    sImplementationId: "89abcdef" });
  const aChanged = faModules( aChangedComposition, {
    [ aModule.id ]: "Core API"
  }).modules[ 0 ];
  assert.notStrictEqual( aChanged.composition_id, aModule.composition_id );
  assert.strictEqual( aChanged.id, aModule.id );
  assert.strictEqual( aChanged.name, "Core API" );
  assert.deepStrictEqual( aPlain.unassigned_specification_ids, [ "s-b" ]);
  const { fzWriteModuleReport, fzWriteJsonAtomic, sModuleReportPath } = require(
    "../scripts/modularization.js"
  );
  fs.writeFileSync( path.join( sRoot, "atomic.json" ), "{\"version\":1}\n" );
  const fRename = fs.renameSync;
  try{
    fs.renameSync = () => { throw new Error( "simulated interrupted replacement" ); };
    assert.throws(() => fzWriteJsonAtomic( sRoot, "atomic.json", { version: 2 } ),
      /simulated interrupted replacement/);
  }
  finally{ fs.renameSync = fRename; }
  assert.deepStrictEqual(
    JSON.parse( fs.readFileSync( path.join( sRoot, "atomic.json" ), "utf8" )),
    { version: 1 }, "failed replacement leaves the previous complete file intact"
  );
  fzWriteModuleReport( sRoot, aPlain );
  assert.strictEqual( faReadModuleReport( sRoot ).sProblem, null );
  const aLegacyReport = structuredClone( aPlain );
  aLegacyReport.schema_version = 1;
  fzWriteModuleReport( sRoot, aLegacyReport );
  assert.match( faReadModuleReport( sRoot ).sProblem, /invalid modularization report/ );
  const aMissingImplementationId = structuredClone( aPlain );
  delete aMissingImplementationId.modules[ 0 ].implementation_groups[ 0 ].implementation_id;
  fzWriteModuleReport( sRoot, aMissingImplementationId );
  assert.match( faReadModuleReport( sRoot ).sProblem, /invalid modularization report/ );
  fzWriteModuleReport( sRoot, aPlain );
  fs.writeFileSync( path.join( sRoot, ".concord/module-names.json" ), "{", "utf8" );
  assert.match( faReadModuleNames( sRoot ).sProblem, /invalid or unreadable JSON/ );
  fs.rmSync( path.join( sRoot, ".concord/module-names.json" ));
  fs.writeFileSync( path.join( sRoot, sModuleReportPath ), "{", "utf8" );
  assert.match( faReadModuleReport( sRoot ).sProblem, /invalid or unreadable JSON/ );
  fzWriteModuleReport( sRoot, aPlain );
  const aMalformed = structuredClone( aPlain );
  aMalformed.modules[ 0 ].files = "not a list";
  fzWriteModuleReport( sRoot, aMalformed );
  assert.match( faReadModuleReport( sRoot ).sProblem, /invalid modularization report/ );
  fzWriteModuleReport( sRoot, aPlain );
  const { fClearCache } = require( "../scripts/spec-map-cache.js" );
  fClearCache( sRoot );
  assert.ok( fs.existsSync( path.join( sRoot, sModuleReportPath )),
    "cache cleanup retains the generated report" );
  assert.strictEqual( faReadModuleNames( sRoot ).sProblem, null );
});

// @proves s-d5iq0i
// @proves s-s4jv0j
// @proves s-m8a5yo
// @proves s-owsy86
// @proves s-1p6mbf
/* {#it-omag5b} */ test( "modularize saves names by stable module id and refreshes the report", () => {
  const aModel = fModel({
    aLines: { vaImplements: [
      { sPath: "src/name.js", sReason: null, sId: "s-a", nSourceStartLine: 3, nSourceEndLine: 8 }
    ], vaTestedBy: [] },
    vaCode: [{ sPath: "src/name.js", sText: "export const answer = 42;\n" }]
  });
  const aModule = faModules( aModel ).modules[ 0 ];
  const sId = aModule.id;
  const fRun = ( sName ) => fzMain(
    [ "--name", sId, sName ], sRoot, () => {}, () => {}, {
      faContextModel: () => ({ sProblem: null, aModel }), vsIntentDir: [ "intent" ]
    }
  );
  assert.strictEqual( fRun( "Core Area" ), 0 );
  assert.deepStrictEqual( faReadModuleNames( sRoot ).aNames,
    { [ aModule.id ]: "Core Area" });
  assert.deepStrictEqual(
    JSON.parse( fs.readFileSync( path.join( sRoot, ".concord/module-names.json" ), "utf8" )),
    { version: 4, names: { [ aModule.id ]: "Core Area" }, legacy_names: {} }
  );
  assert.strictEqual(
    faReadModuleReport( sRoot ).aReport.modules.find(( aModule ) => aModule.id === sId ).name,
    "Core Area"
  );
  assert.strictEqual( fRun( "one two three four five" ), 2 );
  assert.strictEqual( fzMain([
    "--name", "module-0000000000000000", "Unknown"
  ], sRoot, () => {}, () => {}, {
    faContextModel: () => ({ sProblem: null, aModel }), vsIntentDir: [ "intent" ]
  }), 2 );
  assert.strictEqual( fRun( "Unlisted Module" ), 0 );
});

/* {#it-y5bika} */ test( "modularize refuses an unreadable module-names file", () => {
  const sNamesPath = path.join( sRoot, ".concord/module-names.json" );
  const sReportPath = path.join( sRoot, ".concord/modularization-report.json" );
  fs.mkdirSync( path.dirname( sNamesPath ), { recursive: true });
  fs.writeFileSync( sNamesPath, "{", "utf8" );
  fs.writeFileSync( sReportPath, "preserve existing report", "utf8" );
  let sOut = "", sErr = "";
  const nExit = fzMain( [], sRoot, ( s ) => { sOut += s; },
    ( s ) => { sErr += s; }, {
      faContextModel: () => ({ sProblem: null, aModel: fModel() }),
      vsIntentDir: [ "intent" ]
    });
  assert.strictEqual( nExit, 2 );
  assert.match( sErr, /module-names\.json: invalid or unreadable JSON/ );
  assert.strictEqual( sOut, "" );
  assert.strictEqual(
    fs.readFileSync( sReportPath, "utf8" ), "preserve existing report"
  );
});

// @proves s-emjfbe
// @proves s-rupnjk
// @proves s-phvg1s
// @proves s-4988vs
// @proves s-o7qdha
// @proves s-fjq6de
// @proves s-zxb5ug
// @proves s-6qboe1
// @proves s-5rqkvi
// @proves s-t28pi4
// @proves s-rtzxif
// @proves s-mivaqb
// @proves s-jfjxwk
// @proves s-offhau
// @proves s-epkgle
// @proves s-g76xv5
// @proves s-sgkzik
// @proves s-3wn703
// @proves s-f5exyl
// @proves s-3oite7
// @proves s-d4m6rf
// @proves s-o84hif
// @proves s-j94zc5
// @proves s-yfvxys
// @proves s-p1mm34
// @proves s-7663xs
// @proves s-wjp6f0
// @proves s-wtdlie
// @proves s-wg5p06
// @proves s-iagapp
// @proves s-9b509d
// @proves s-8d2du5
// @proves s-w7v08t
// @proves s-jo065h
// @proves s-jfjxwk
/* {#it-kb6he3} */ test( "static graph relationships produce deterministic split and bridge recommendations", () => {
  const aModel = fModel();
  const vaRecommendation = faRecommendations( aModel );
  assert.deepStrictEqual( vaRecommendation, [],
    "unrelated statements in one spec file are not a spec-split candidate" );
  assert.strictEqual( fvaGateEntry({ sProblem: null, vaOpen: vaRecommendation }).length, 0 );
  assert.deepStrictEqual( faRecommendations( fModel({
    aLines: { vaImplements: [], vaTestedBy: [] }, vaMarker: [],
    aRootRefs: { vaList: [] }, vaTestParsed: []
  }) ), [] );

  const aCodeSplit = fModel({
    aLines: {
      vaImplements: [
        { sPath: "src/shared.js", sReason: null, sId: "s-a", nSourceStartLine: 10, nSourceEndLine: 20 },
        { sPath: "src/shared.js", sReason: null, sId: "s-b", nSourceStartLine: 30, nSourceEndLine: 40 }
      ],
      vaTestedBy: [
        { sPath: "src/shared.js", sReason: null, sTestUnitId: "ut-unit01", sTestKind: "unit", nSourceStartLine: 10, nSourceEndLine: 20 },
        { sPath: "src/shared.js", sReason: null, sTestUnitId: "ut-unit02", sTestKind: "unit", nSourceStartLine: 30, nSourceEndLine: 40 }
      ]
    }
  });
  assert.deepStrictEqual( faRecommendations( aCodeSplit ).map(( aRec ) => aRec.kind ), [
    "code-split"
  ]);
  const vaCodeSplit = faRecommendations( aCodeSplit );
  const aShifted = fModel({
    aLines: {
      vaImplements: [
        { sPath: "src/shared.js", sReason: null, sId: "s-a", nSourceStartLine: 110, nSourceEndLine: 120 },
        { sPath: "src/shared.js", sReason: null, sId: "s-b", nSourceStartLine: 130, nSourceEndLine: 140 }
      ],
      vaTestedBy: [
        { sPath: "src/shared.js", sReason: null, sTestUnitId: "ut-unit01", sTestKind: "unit", nSourceStartLine: 110, nSourceEndLine: 120 },
        { sPath: "src/shared.js", sReason: null, sTestUnitId: "ut-unit02", sTestKind: "unit", nSourceStartLine: 130, nSourceEndLine: 140 }
      ]
    }
  });
  assert.strictEqual( faRecommendations( aShifted )[ 0 ].id, vaCodeSplit[ 0 ].id );
  assert.strictEqual(
    faRecommendations( aShifted )[ 0 ].evidence_fingerprint,
    vaCodeSplit[ 0 ].evidence_fingerprint
  );
  const aSharedTests = fModel({
    aLines: {
      vaImplements: aCodeSplit.aLines.vaImplements,
      vaTestedBy: [
        { sPath: "src/shared.js", sReason: null, sTestUnitId: "ut-shared", sTestKind: "unit", nSourceStartLine: 10, nSourceEndLine: 40 }
      ]
    }
  });
  assert.ok( !faRecommendations( aSharedTests ).some(( aRec ) => aRec.kind === "code-split" ));
  const aSharedIntegration = fModel({
    aLines: {
      vaImplements: aCodeSplit.aLines.vaImplements,
      vaTestedBy: aCodeSplit.aLines.vaTestedBy.concat([
        { sPath: "src/shared.js", sReason: null, sTestUnitId: "it-cross1",
          sTestKind: "integration", nSourceStartLine: 10, nSourceEndLine: 40 }
      ])
    }
  });
  assert.ok( faRecommendations( aSharedIntegration ).some(( aRec ) => aRec.kind === "code-split" ),
    "an integration test spanning regions does not make their unit evidence shared" );
  const aSharedLegacy = fModel({
    aLines: {
      vaImplements: aCodeSplit.aLines.vaImplements,
      vaTestedBy: aCodeSplit.aLines.vaTestedBy.concat([
        { sPath: "src/shared.js", sReason: null, sTestUnitId: "t-legacy",
          sTestKind: "unclassified", nSourceStartLine: 10, nSourceEndLine: 40 }
      ])
    }
  });
  assert.ok( faRecommendations( aSharedLegacy ).some(( aRec ) => aRec.kind === "code-split" ),
    "unclassified legacy tests do not establish module independence" );
  const aGroupedSplit = fModel({
    aLines: {
      vaImplements: [
        { sPath: "src/shared.js", sReason: null, sId: "s-a", nSourceStartLine: 10, nSourceEndLine: 20 },
        { sPath: "src/shared.js", sReason: null, sId: "s-b", nSourceStartLine: 30, nSourceEndLine: 40 },
        { sPath: "src/shared.js", sReason: null, sId: "s-b", nSourceStartLine: 50, nSourceEndLine: 60 }
      ],
      vaTestedBy: [
        { sPath: "src/shared.js", sReason: null, sTestUnitId: "ut-unit01", sTestKind: "unit", nSourceStartLine: 10, nSourceEndLine: 20 },
        { sPath: "src/shared.js", sReason: null, sTestUnitId: "ut-unit02", sTestKind: "unit", nSourceStartLine: 30, nSourceEndLine: 40 },
        { sPath: "src/shared.js", sReason: null, sTestUnitId: "ut-unit02", sTestKind: "unit", nSourceStartLine: 50, nSourceEndLine: 60 }
      ]
    }
  });
  assert.ok( faRecommendations( aGroupedSplit ).some(( aRec ) => aRec.kind === "code-split" ));

  const aBridgeModel = fBridgeModel([
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ], { vaTestUnitByGroup: [ [ "it-cross1" ], [], [], [], [ "it-cross1" ], [], [], [] ],
    sTestKindByUnit: { "it-cross1": "integration" } });
  const vaBridge = faRecommendations( aBridgeModel );
  assert.deepStrictEqual( vaBridge.map(( aRec ) => aRec.kind ), [ "specification-split" ]);
  const aBridge = vaBridge[ 0 ];
  assert.deepStrictEqual( aBridge.candidate_statements.map(( aSpec ) => aSpec.id ), [ "s-D" ]);
  assert.deepStrictEqual( aBridge.partitions.map(( aPart ) => aPart.paths ), [
    [ "src/group-1.js", "src/group-2.js", "src/group-3.js", "src/group-4.js" ],
    [ "src/group-5.js", "src/group-6.js", "src/group-7.js", "src/group-8.js" ]
  ]);
  assert.deepStrictEqual( aBridge.partitions.map(( aPart ) => aPart.specification_ids ), [
    [ "s-A", "s-B", "s-C" ], [ "s-E", "s-F", "s-G" ]
  ]);
  assert.deepStrictEqual( aBridge.shared_test_unit_ids, [] );
  assert.deepStrictEqual( aBridge.shared_integration_test_unit_ids, [ "#it-cross1" ] );
  assert.deepStrictEqual( aBridge.split_analysis.independent_file_partitions.map(( aPart ) => (
    aPart.code_files
  )), [
    [ "src/group-1.js", "src/group-2.js", "src/group-3.js", "src/group-4.js" ],
    [ "src/group-5.js", "src/group-6.js", "src/group-7.js", "src/group-8.js" ]
  ]);
  assert.ok( aBridge.split_analysis.independent_file_partitions.every(( aPart ) => (
    Array.isArray( aPart.cohesive_components )
  )));

  const aChain = fBridgeModel([
    [ "s-A", "s-B" ], [ "s-B", "s-C" ], [ "s-C", "s-D" ], [ "s-D", "s-E" ]
  ]);
  assert.deepStrictEqual( faRecommendations( aChain ), [],
    "a chain of bridge-only blocks does not reveal a cohesive module boundary" );

  const aUserExample = fBridgeModel([
    [ "s-A", "s-B", "s-C" ], [ "s-A", "s-C" ], [ "s-B", "s-C", "s-D" ],
    [ "s-D", "s-E" ], [ "s-E" ]
  ]);
  const vaUserExample = faRecommendations( aUserExample );
  assert.deepStrictEqual( vaUserExample.map(( aRec ) => (
    aRec.candidate_statements.map(( aStatement ) => aStatement.id )
  )), [[ "s-D" ]]);
  assert.deepStrictEqual( vaUserExample[ 0 ].split_analysis.independent_file_partitions.map(( aPart ) => (
    aPart.code_files
  )), [
    [ "src/group-1.js", "src/group-2.js", "src/group-3.js" ],
    [ "src/group-4.js", "src/group-5.js" ]
  ]);
  assert.deepStrictEqual(
    vaUserExample[ 0 ].split_analysis.independent_file_partitions.map(( aPart ) => (
      aPart.cohesive_components.map(( aBlock ) => aBlock.specification_ids )
    )), [ [ [ "s-A", "s-B", "s-C" ] ], [] ]
  );

  const aSmallCohesiveSplit = fBridgeModel([
    [ "s-A", "s-B" ], [ "s-A", "s-B" ], [ "s-B", "s-D" ],
    [ "s-D", "s-E" ], [ "s-D", "s-E" ]
  ]);
  assert.ok( faRecommendations( aSmallCohesiveSplit ).some(( aRec ) => (
    aRec.candidate_statements.some(( aStatement ) => aStatement.id === "s-D")
      && aRec.split_analysis.independent_file_partitions.some(( aPart ) => (
        aPart.cohesive_components.some(( aBlock ) => (
          JSON.stringify( aBlock.specification_ids ) === JSON.stringify([ "s-A", "s-B" ])
        ))
      ))
  )), "a two-specification biconnected module remains eligible" );

  const aNestedCohesion = fBridgeModel([
    [ "s-A", "s-B", "s-C" ], [ "s-A", "s-C" ], [ "s-B", "s-C" ],
    [ "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ], [ "s-D", "s-E" ],
    [ "s-D", "s-F" ], [ "s-F", "s-G" ], [ "s-G", "s-H", "s-I" ],
    [ "s-G", "s-I" ], [ "s-H", "s-I" ]
  ]);
  assert.deepStrictEqual( faRecommendations( aNestedCohesion ).map(( aRec ) => (
    aRec.candidate_statements.map(( aStatement ) => aStatement.id )
  )).sort(( aA, aB ) => aA[ 0 ].localeCompare( aB[ 0 ])), [
    [ "s-C" ], [ "s-D" ], [ "s-F" ], [ "s-G" ]
  ]);

  const aOverlappingBridge = fModel({
    aLines: { vaImplements: [
      { sPath: "src/shared.js", sReason: null, sId: "s-A", nSourceStartLine: 10, nSourceEndLine: 30 },
      { sPath: "src/shared.js", sReason: null, sId: "s-D", nSourceStartLine: 20, nSourceEndLine: 40 },
      { sPath: "src/shared.js", sReason: null, sId: "s-B", nSourceStartLine: 35, nSourceEndLine: 50 }
    ], vaTestedBy: [] }, vaMarker: [ "s-A", "s-D", "s-B" ].map(( sId ) => ({
      sType: "s", sId, sPath: "specs/" + sId + ".md",
      sText: `Specification ${sId}.`, bMalformed: false
    })), vaCode: [ "src/shared.js" ].map(( sPath ) => ({
      sPath, sText: "export const behavior = true;\n"
    }))
  });
  assert.deepStrictEqual( faRecommendations( aOverlappingBridge ), [],
    "overlapping implementation regions are connected by their shared code ownership" );

  const aSameFilePartitions = fModel({
    aLines: { vaImplements: [
      { sPath: "src/shared.js", sReason: null, sId: "s-A", nSourceStartLine: 10, nSourceEndLine: 20 },
      { sPath: "src/shared.js", sReason: null, sId: "s-D", nSourceStartLine: 30, nSourceEndLine: 40 },
      { sPath: "src/shared.js", sReason: null, sId: "s-D", nSourceStartLine: 50, nSourceEndLine: 60 },
      { sPath: "src/shared.js", sReason: null, sId: "s-B", nSourceStartLine: 70, nSourceEndLine: 80 }
    ], vaTestedBy: [] }, vaMarker: [ "s-A", "s-D", "s-B" ].map(( sId ) => ({
      sType: "s", sId, sPath: "specs/" + sId + ".md",
      sText: `Specification ${sId}.`, bMalformed: false
    })), vaCode: [{ sPath: "src/shared.js", sText: "export const behavior = true;\n" }]
  });
  assert.deepStrictEqual( faRecommendations( aSameFilePartitions ), [],
    "separate regions of one source file are not independent file partitions" );

  const aDocumentationBridge = fModel({
    aLines: { vaImplements: [
      { sPath: "src/a.js", sReason: null, sId: "s-D", nSourceStartLine: 1, nSourceEndLine: 2 },
      { sPath: "roles/reviewer.md", sReason: null, sId: "s-D", nSourceStartLine: 1, nSourceEndLine: 2 }
    ], vaTestedBy: [] },
    vaMarker: [{ sType: "s", sId: "s-D", sPath: "specs/contract.md",
      sText: "Contract.", bMalformed: false }],
    aRootRefs: { vaList: [] }, vaTestParsed: [],
    vaCode: [
      { sPath: "src/a.js", sText: "export const a = true;\n" },
      { sPath: "roles/reviewer.md", sText: "Reviewer guidance.\n" }
    ]
  });
  assert.deepStrictEqual( faRecommendations( aDocumentationBridge ), [],
    "documentation implementations do not form source-code module partitions" );

  const aBridgeShifted = fBridgeModel([
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ], { vaTestUnitByGroup: [ [ "it-cross1" ], [], [], [], [ "it-cross1" ], [], [], [] ],
    sTestKindByUnit: { "it-cross1": "integration" } });
  aBridgeShifted.aLines.vaImplements.forEach(( aRef ) => {
    aRef.nSourceStartLine += 500; aRef.nSourceEndLine += 500;
  });
  aBridgeShifted.aLines.vaTestedBy.forEach(( aRef ) => {
    aRef.nSourceStartLine += 500; aRef.nSourceEndLine += 500;
  });
  assert.strictEqual( faRecommendations( aBridgeShifted )[ 0 ].id, aBridge.id );

  const aTriangle = fBridgeModel([
    [ "s-A", "s-B" ], [ "s-A", "s-C" ], [ "s-B", "s-C" ]
  ]);
  assert.deepStrictEqual( faRecommendations( aTriangle ), [],
    "a cyclic shared-spec group has no articulation spec" );

  const aConnectedBridge = fBridgeModel([
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ], { maSourceText: {
    "src/group-4.js": 'import "./group-5.js";\n',
    "src/group-5.js": "export const behavior = true;\n"
  }});
  assert.deepStrictEqual( faRecommendations( aConnectedBridge ), [],
    "a direct code dependency supplies an alternate path around the spec" );

  const aOutsideImporter = fBridgeModel([
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ]);
  aOutsideImporter.vaCode.push({ sPath: "src/index.js",
    sText: 'import "./group-4.js"; import "./group-5.js";\n' });
  assert.deepStrictEqual( faRecommendations( aOutsideImporter ).map(( aRec ) => (
    aRec.candidate_statements.map(( aSpec ) => aSpec.id )
  )), [[ "s-D" ]], "an importer outside the implementation graph does not add a path" );

  const aUnknownDependency = fBridgeModel([
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ], { maSourceText: {
    "src/group-1.js": 'import makePath from "./missing.js"; '
      + 'import "./settings.json"; import("../../outside.js"); '
      + 'import(makePath());\n'
  }});
  aUnknownDependency.aFiles = {
    aConfig: { vsDirRead: [ "src" ], vaSuite: [] },
    fvsPathFile: () => [
      ...aUnknownDependency.vaCode.map(( aFile ) => aFile.sPath),
      "src/settings.json"
    ]
  };
  const aUnknownRecommendation = faRecommendations( aUnknownDependency )[ 0 ];
  assert.ok( aUnknownRecommendation.unexamined_dependencies.some(( aItem ) => (
    aItem.sReason.includes( "does not resolve to a project file" )
  )), "an unresolved local target remains visible as unexamined" );
  assert.ok( aUnknownRecommendation.unexamined_dependencies.some(( aItem ) => (
    aItem.sReason.includes( "resolves outside the project" )
  )), "an out-of-project target remains visible as unexamined" );
  assert.ok( aUnknownRecommendation.unexamined_dependencies.some(( aItem ) => (
    /computed/.test( aItem.sReason )
  )), "a dynamic target remains visible as unexamined" );
  assert.ok( aUnknownRecommendation.unexamined_dependencies.some(( aItem ) => (
    aItem.sReason.includes( "no Concord code reader" )
      && aItem.sSpecifier === "./settings.json"
  )), "a local non-reader target remains visible as unexamined" );
  assert.ok( aUnknownRecommendation.dependency_edges.every(( aItem ) => (
    aItem.target_path !== "src/settings.json"
  )), "a local non-reader target does not become a dependency edge" );

  const aJsDependencies = faDependenciesForPath(
    'import "./local.js";\n// require("./comment.js")\nrequire(makePath());\n',
    "src/a.js"
  );
  assert.deepStrictEqual( aJsDependencies.vaDependency.map(( aItem ) => aItem.sSpecifier ), [
    "./local.js"
  ]);
  assert.ok( aJsDependencies.vaUnexamined.some(( aItem ) => /computed/.test( aItem.sReason )));
  const aCssDependencies = faDependenciesForPath(
    '/* @import "./comment.css"; */\n@import "./local.css";\n', "src/a.css"
  );
  assert.deepStrictEqual( aCssDependencies.vaDependency.map(( aItem ) => aItem.sSpecifier ), [
    "./local.css"
  ]);
  const aHtmlDependencies = faDependenciesForPath(
    '<!-- <script src="./comment.js"></script> -->\n<script src="./local.js"></script>',
    "src/a.html"
  );
  assert.deepStrictEqual( aHtmlDependencies.vaDependency.map(( aItem ) => aItem.sSpecifier ), [
    "./local.js"
  ]);
  const aBashDependencies = faDependenciesForPath(
    '# source ./comment.sh\nsource "./local.sh"\nsource "$DYNAMIC"\n',
    "src/a.sh"
  );
  assert.deepStrictEqual( aBashDependencies.vaDependency.map(( aItem ) => aItem.sSpecifier ), [
    "./local.sh"
  ]);
  assert.ok( aBashDependencies.vaUnexamined.some(( aItem ) => /dynamic/.test( aItem.sReason )));
  const aRustDependencies = faDependenciesForPath(
    '// mod commented;\nmod local;\n', "src/a.rs"
  );
  assert.deepStrictEqual( aRustDependencies.vaDependency.map(( aItem ) => aItem.sSpecifier ), [
    "./local"
  ]);
});

// @proves s-iy4xht
// @proves s-6px9ja
// @proves s-5dvpqv
// @proves s-7kswmf
// @proves s-uyfi8b
// @proves s-4mr6tc
/* {#it-726x5z} */ test( "mixed specification and test files produce module-purity recommendations", () => {
  const vaProtected = [
    [ "specs/mixed.md", "{#s-original} Statement text.\n" ],
    [ "test/mixed.test.js", "test source\n" ],
    [ "src/alpha.js", "implementation source\n" ]
  ];
  for( const [ sRelative, sContents ] of vaProtected ){
    const sPath = path.join( sRoot, sRelative );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, sContents );
  }
  const aOriginalFiles = vaProtected.map(([ sRelative, sContents ]) => [
    sRelative, fs.readFileSync( path.join( sRoot, sRelative ), "utf8" ), sContents
  ]);
  const aBase = fModel();
  const aSpecMix = fModel({
    vaMarker: aBase.vaMarker.map(( aMarker ) => aMarker.sType === "s"
      ? { ...aMarker, sPath: "specs/mixed.md" } : aMarker)
  });
  const aSpecRec = faRecommendations( aSpecMix ).find(( aRec ) => (
    aRec.kind === "specification-file-split"
  ));
  assert.ok( aSpecRec );
  assert.strictEqual( aSpecRec.affected_paths[ 0 ], "specs/mixed.md" );
  assert.deepStrictEqual( aSpecRec.module_groups.map(( aGroup ) => (
    aGroup.source_statement_ids
  )).sort(( aA, aB ) => aA[ 0 ].localeCompare( aB[ 0 ])), [
    [ "s-a" ], [ "s-b" ]
  ]);

  const aOneModuleAndUnassigned = fModel({
    vaMarker: aBase.vaMarker.filter(( aMarker ) => aMarker.sId === "s-a").concat({
      sType: "s", sId: "s-unassigned",
      sPath: "specs/mixed.md", sText: "Unassigned statement.", bMalformed: false })
      .map(( aMarker ) => aMarker.sType === "s"
        ? { ...aMarker, sPath: "specs/mixed.md" } : aMarker)
  });
  assert.strictEqual( faRecommendations( aOneModuleAndUnassigned ).some(( aRec ) => (
    aRec.kind === "specification-file-split"
  )), false );

  const aTestMix = fModel({
    vaTestParsed: [{
      sPath: "test/mixed.test.js",
      vaCall: [
        { sKind: "test", sUnitId: "ut-aaaaaa", vaStmt: [{ sId: "s-a" }] },
        { sKind: "test", sUnitId: "ut-bbbbbb", vaStmt: [{ sId: "s-b" }] },
        { sKind: "test", sUnitId: "ut-eeeeee", sTestKind: "unit",
          vaStmt: [{ sId: "s-a" }, { sId: "s-b" }] },
        { sKind: "test", sUnitId: "it-cccccc", sTestKind: "integration",
          vaStmt: [{ sId: "s-a" }, { sId: "s-b" }] }
      ]
    }]
  });
  const aTestMixBefore = structuredClone( aTestMix );
  const aTestRec = faRecommendations( aTestMix ).find(( aRec ) => (
    aRec.kind === "test-file-split"
  ));
  assert.ok( aTestRec );
  assert.strictEqual( aTestRec.affected_paths[ 0 ], "test/mixed.test.js" );
  const aAssignedTestGroups = aTestRec.module_groups.filter(( aGroup ) => (
    aGroup.module_id !== "unassigned"
  ));
  const aIntegrationGroup = aTestRec.module_groups.find(( aGroup ) => (
    aGroup.module_id === "unassigned"
  ));
  assert.ok( aAssignedTestGroups.every(( aGroup ) => (
    aGroup.cross_module_test_unit_ids.includes( "#ut-eeeeee" )
  )));
  assert.ok( aIntegrationGroup );
  assert.deepStrictEqual( aIntegrationGroup.test_unit_ids, [ "#it-cccccc" ] );
  assert.deepStrictEqual( aIntegrationGroup.cross_module_test_unit_ids, [ "#it-cccccc" ] );
  assert.deepStrictEqual( aTestRec.module_groups.map(( aGroup ) => (
    aGroup.test_unit_ids
  )).sort(( aA, aB ) => aA[ 0 ].localeCompare( aB[ 0 ])), [
    [ "#it-cccccc" ], [ "#ut-aaaaaa", "#ut-eeeeee" ],
    [ "#ut-bbbbbb", "#ut-eeeeee" ]
  ]);

  const aOneModuleAndUnassignedTest = fModel({
    vaTestParsed: [{ sPath: "test/one-module-and-unassigned.test.js",
      vaCall: [{ sKind: "test", sUnitId: "ut-zzzzzz", vaStmt: [
        { sId: "s-a" }, { sId: "s-unassigned" }
      ]}] }]
  });
  assert.strictEqual( faRecommendations( aOneModuleAndUnassignedTest ).some(( aRec ) => (
    aRec.kind === "test-file-split"
  )), false );
  let sReviewOutput = "";
  assert.strictEqual( fzMain([ "--view", aTestRec.id ], sRoot,
    ( sText ) => { sReviewOutput += sText; }, () => {}, {
      faContextModel: () => ({ sProblem: null, aModel: aTestMix }),
      faReadModuleNames: () => ({ sProblem: null, aNames: {} }),
      vsIntentDir: [ "intent" ]
    }), 0 );
  assert.match( JSON.parse( sReviewOutput ).instructions,
    /split module-assigned unit tests into files for their single module/i );
  assert.match( JSON.parse( sReviewOutput ).instructions,
    /integration tests together as a separate unassigned group/i );
  assert.match( JSON.parse( sReviewOutput ).instructions,
    /cannot be divided automatically/i );
  assert.strictEqual( JSON.stringify( aTestMix ), JSON.stringify( aTestMixBefore ),
    "generating and viewing the proposal does not change marker text, ids, or proof groups" );
  aOriginalFiles.forEach(([ sRelative, sBefore, sExpected ]) => {
    assert.strictEqual( sBefore, sExpected );
    assert.strictEqual( fs.readFileSync( path.join( sRoot, sRelative ), "utf8" ), sExpected,
      "proposal generation does not move or rewrite project files" );
  });

  const aModules = faModules( aBase ).modules;
  const aProposal = faProposedChanges([ aTestRec ], aModules )[ 0 ];
  assert.strictEqual( aProposal.kind, "file-split" );
  assert.deepStrictEqual( aProposal.result_modules.map(( aResult ) => (
    [ aResult.module_id, aResult.module_name, aResult.color, aResult.files ]
  )), aTestRec.module_groups.map(( aGroup ) => {
    const aModule = aModules.find(( aItem ) => aItem.id === aGroup.module_id );
    return [ aGroup.module_id, aGroup.module_name || aGroup.module_id,
      aModule?.color || "#64748b", [ aGroup.path ] ];
  }));
});

// @proves s-odupqk
// @proves s-pahj81
// @proves s-mifvnh
// @proves s-zlyab9
// @proves s-9i97pn
// @proves s-pnavjm
// @proves s-63p7d2
// @proves s-vd3cy2
// @proves s-e9tqv6
/* {#it-jkgwre} */ test( "current decisions satisfy the gate, changed evidence reopens, and deferral expires on HEAD change", () => {
  const aCandidate = faRecommendations( fCandidateModel())[ 0 ];
  const aModel = fCandidateModel();
  const aDeps = { aModel, vsIntentDir: [ "intent" ], fsHead: () => "head-a" };
  assert.strictEqual( faState( sRoot, [ aCandidate ], aDeps ).vaOpen.length, 1 );
  fzWriteDecision( sRoot, {
    version: 1, id: aCandidate.id,
    evidence_fingerprint: aCandidate.evidence_fingerprint,
    disposition: "will-not-act-upon", note: "legacy decision",
    reviewed_at: new Date().toISOString()
  });
  assert.strictEqual( faState( sRoot, [ aCandidate ], aDeps ).vaOpen.length, 1 );
  const aRecord = {
    version: 1, id: aCandidate.id,
    evidence_fingerprint: aCandidate.evidence_fingerprint,
    disposition: "will-not-act-upon", note: "reviewed", reviewed_at: new Date().toISOString(),
    intent_id: "m-deci01",
    scope: { kind: aCandidate.kind, affected_paths: aCandidate.affected_paths }
  };
  fzWriteDecision( sRoot, aRecord );
  assert.strictEqual( faState( sRoot, [ aCandidate ], aDeps ).vaOpen.length, 0 );
  const aChangedSameScope = { ...aCandidate, id: "mod-aaaaaaaaaaaaaaaa",
    evidence_fingerprint: "f".repeat( 64 ) };
  assert.strictEqual( faState( sRoot, [ aChangedSameScope ], aDeps ).vaOpen.length, 0 );
  const aSupersededModel = fModel({
    vaSupersession: [ { sOld: "m-deci01", sNew: "m-repl01" } ]
  });
  const aExpiredIntent = faState( sRoot, [ aChangedSameScope ], {
    ...aDeps, aModel: aSupersededModel
  });
  assert.strictEqual( aExpiredIntent.vaOpen.length, 1 );
  assert.strictEqual( aExpiredIntent.vaSupersededIntent[ 0 ].intent_id, "m-deci01" );

  fzWriteDecision( sRoot, { ...aRecord, id: aCandidate.id,
    disposition: "defer-and-ask-later", head: "head-a" });
  assert.strictEqual( faState( sRoot, [ aCandidate ], aDeps ).vaOpen.length, 0 );
  assert.strictEqual( faState( sRoot, [ aCandidate ], { ...aDeps, fsHead: () => "head-b" }).vaOpen.length, 1 );
});

// @proves s-51y3b0
// @proves s-e9tqv6
// @proves s-wd7nds
// @proves s-sz5ark
// @proves s-89wbi1
// @proves s-en28jf
// @proves s-yb28n8
// @proves s-g0swg3
// @proves s-aby0n5
// @proves s-5x8vfx
// @proves s-oh9m03
// @proves s-if5ad2
/* {#it-0e1f1q} */ test( "modularize CLI counts, emits candidates and requires a note", () => {
  const aCandidate = faRecommendations( fCandidateModel())[ 0 ];
  let sOut = "", sErr = "";
  let aRecorded = null;
  const fRun = ( vsArg, aModel = fCandidateModel()) => {
    sOut = ""; sErr = "";
    const nExit = fzMain( vsArg, sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
      faContextModel: () => ({ sProblem: null, aModel }),
      vsIntentDir: [ "intent" ],
      fsHead: () => "head-current",
      fzWriteDecision: ( sRootForRecord, aRecord ) => { aRecorded = aRecord; }
    });
    return { nExit, sOut, sErr };
  };
  const aSummaryResult = fRun([]);
  assert.strictEqual( aSummaryResult.nExit, 0 );
  const aSummary = JSON.parse( aSummaryResult.sOut );
  assert.strictEqual( aSummary.open_recommendations, 1 );
  assert.ok( aSummary.modules.length > 0 );
  assert.ok( aSummary.modules.every(( aModule ) => (
    typeof aModule.id === "string" && Array.isArray( aModule.specification_ids )
  )));
  assert.ok( aSummary.instructions[ 0 ].includes( "ask the model" ));
  assert.match( aSummary.instructions[ 2 ], /concord modularize --next/ );
  assert.deepStrictEqual( fRun([ "--count" ]), {
    nExit: 0, sOut: "1\n", sErr: ""
  });
  const aWrittenReport = faReadModuleReport( sRoot );
  assert.strictEqual( aWrittenReport.sProblem, null );
  assert.strictEqual( aWrittenReport.aReport.schema_version, 2 );
  assert.ok( aWrittenReport.aReport.graph_fingerprint );
  assert.strictEqual( aWrittenReport.aReport.recommendations.length, 1 );
  assert.strictEqual(
    fs.existsSync( path.join( sRoot, ".concord/modularization-decisions" )), false,
    "generating a derived report does not create or change decision records"
  );
  const aTwoOpenModel = fModel({
    aLines: {
      vaImplements: [
        { sPath: "src/a.js", sReason: null, sId: "s-a", nSourceStartLine: 10, nSourceEndLine: 20 },
        { sPath: "src/a.js", sReason: null, sId: "s-b", nSourceStartLine: 30, nSourceEndLine: 40 },
        { sPath: "src/b.js", sReason: null, sId: "s-c", nSourceStartLine: 10, nSourceEndLine: 20 },
        { sPath: "src/b.js", sReason: null, sId: "s-d", nSourceStartLine: 30, nSourceEndLine: 40 }
      ],
      vaTestedBy: [
        { sPath: "src/a.js", sReason: null, sTestUnitId: "ut-unit01", sTestKind: "unit", nSourceStartLine: 10, nSourceEndLine: 20 },
        { sPath: "src/a.js", sReason: null, sTestUnitId: "ut-unit02", sTestKind: "unit", nSourceStartLine: 30, nSourceEndLine: 40 },
        { sPath: "src/b.js", sReason: null, sTestUnitId: "ut-unit03", sTestKind: "unit", nSourceStartLine: 10, nSourceEndLine: 20 },
        { sPath: "src/b.js", sReason: null, sTestUnitId: "ut-unit04", sTestKind: "unit", nSourceStartLine: 30, nSourceEndLine: 40 }
      ]
    },
    vaMarker: fModel().vaMarker.concat([ "s-c", "s-d" ].map(( sId ) => ({
      sType: "s", sId, sPath: "specs/" + sId + ".md", bMalformed: false
    }))),
    vaTestParsed: fModel().vaTestParsed.concat([ "c", "d" ].map(( sId ) => ({
      sPath: `test/${sId}.test.js`,
      vaCall: [{ sUnitId: `t-${sId}`, vaStmtLinked: [{ sId: `s-${sId}` }] }]
    })))
  });
  const vaTwoOpen = faRecommendations( aTwoOpenModel );
  assert.strictEqual( vaTwoOpen.length, 2 );
  const aLaterView = JSON.parse( fRun(
    [ "--view", vaTwoOpen[ 1 ].id ], aTwoOpenModel
  ).sOut );
  assert.strictEqual( aLaterView.candidate.id, vaTwoOpen[ 1 ].id );
  assert.strictEqual( aLaterView.remaining_count, 2 );
  assert.strictEqual( JSON.parse( fRun([ "--next" ], aTwoOpenModel ).sOut ).candidate.id,
    vaTwoOpen[ 0 ].id, "viewing a later item does not advance the queue" );

  const aViewed = JSON.parse( fRun([ "--view", aCandidate.id ]).sOut );
  assert.strictEqual( aViewed.candidate.id, aCandidate.id );
  assert.strictEqual( aViewed.view_only, true );
  assert.strictEqual( aViewed.remaining_count, 1 );
  assert.match( aViewed.instructions, /read-only view/i );
  assert.strictEqual( JSON.parse( fRun([ "--next" ]).sOut ).candidate.id, aCandidate.id,
    "viewing a later recommendation does not advance or clear the queue" );
  assert.strictEqual( fRun([ "--view", "mod-0000000000000000" ]).nExit, 2,
    "viewing an id that is not an open recommendation is rejected" );
  const aNext = JSON.parse( fRun([ "--next" ]).sOut );
  assert.strictEqual( aNext.candidate.id, aCandidate.id );
  assert.match( aNext.instructions, /Review this specification-split recommendation/ );
  assert.match( aNext.instructions, /specification-split/ );
  assert.match( aNext.instructions, /Concord cannot infer the semantic split/ );
  assert.ok( aNext.candidate.split_analysis.independent_file_partitions.length >= 2 );
  assert.match( aNext.candidate.split_analysis.proposal_template,
    /If this statement combines distinct obligations X and Y/ );
  assert.deepStrictEqual(
    aNext.candidate.split_analysis.independent_file_partitions[ 0 ].code_files,
    { count: 3, examples: [ "src/group-1.js", "src/group-2.js", "src/group-3.js" ] }
  );
  assert.deepStrictEqual(
    aNext.candidate.split_analysis.independent_file_partitions[ 0 ]
      .cohesive_components[ 0 ].specification_ids,
    [ "s-A", "s-B", "s-C" ]
  );
  assert.strictEqual( aNext.candidate.independence_score, undefined );
  assert.strictEqual( aNext.candidate.groups, undefined );
  assert.match( aNext.instructions, /explain.*human/i );
  assert.match( aNext.instructions, /wait for the human's decision/i );
  assert.match( aNext.instructions, /human's final decision and rationale verbatim as a new motive/i );
  assert.match( aNext.instructions, /will-not-act-upon/ );
  assert.strictEqual( fRun([ "--mark", aCandidate.id, "acted-upon", "--note", " ", "--intent", "m-deci01" ]).nExit, 2 );
  assert.strictEqual( faOptions([ "--mark", aCandidate.id, "acted-upon", "--note", "done", "--intent", "m-deci01" ]).sMode, "mark" );
  assert.strictEqual( faOptions([ "--view", aCandidate.id ]).sMode, "view" );
  assert.strictEqual( faOptions([ "--view", "not-a-recommendation" ]), null );
  assert.strictEqual( fRun([ "--mark", aCandidate.id, "acted-upon", "--note", "split modules", "--intent", "m-deci01" ]).nExit, 0 );
  assert.deepStrictEqual( [ aRecorded.disposition, aRecorded.note, aRecorded.intent_id ], [ "acted-upon", "split modules", "m-deci01" ] );
  assert.deepStrictEqual( aRecorded.scope, {
    kind: aCandidate.kind, affected_paths: aCandidate.affected_paths
  });

  fzWriteDecision( sRoot, {
    version: 2,
    id: aCandidate.id,
    evidence_fingerprint: aCandidate.evidence_fingerprint,
    disposition: "defer-and-ask-later",
    note: "wait for package consumers",
    reviewed_at: new Date().toISOString(),
    intent_id: "m-deci01",
    scope: aCandidate.scope,
    head: "head-before"
  });
  const aReopened = JSON.parse( fRun([ "--next" ]).sOut );
  assert.match( aReopened.instructions, /ask the human whether to act/i );
  assert.deepStrictEqual( aReopened.previous_deferral, {
    disposition: "defer-and-ask-later",
    note: "wait for package consumers",
    deferred_at_head: "head-before",
    current_head: "head-current"
  });

  fzWriteDecision( sRoot, { ...aRecorded, ...aCandidate,
    id: aCandidate.id, disposition: "will-not-act-upon",
    intent_id: "m-deci01", scope: aCandidate.scope,
    note: "keep boundary", reviewed_at: new Date().toISOString() });
  const aSuperseded = fCandidateModel({
    vaSupersession: [ { sOld: "m-deci01", sNew: "m-repl01" } ]
  });
  const aNewReview = JSON.parse( fRun([ "--next" ], aSuperseded ).sOut );
  assert.strictEqual( aNewReview.previous_intent.intent_id, "m-deci01" );
  assert.deepStrictEqual( aNewReview.previous_intent.superseded_by, [
    { id: "m-repl01", text: "Reopen this boundary review." }
  ]);
  assert.match( aNewReview.instructions, /prior boundary motive.*was superseded/i );

  const aCodeSplitModel = fModel({
    aLines: {
      vaImplements: [
        { sPath: "src/parts.js", sReason: null, sId: "s-a", nSourceStartLine: 10, nSourceEndLine: 20 },
        { sPath: "src/parts.js", sReason: null, sId: "s-b", nSourceStartLine: 30, nSourceEndLine: 40 }
      ],
      vaTestedBy: [
        { sPath: "src/parts.js", sReason: null, sTestUnitId: "ut-unit01", sTestKind: "unit", nSourceStartLine: 10, nSourceEndLine: 20 },
        { sPath: "src/parts.js", sReason: null, sTestUnitId: "ut-unit02", sTestKind: "unit", nSourceStartLine: 30, nSourceEndLine: 40 }
      ]
    },
    aRootRefs: { vaList: [
      { aMarker: { sId: "s-a" }, sReason: null, vaRef: [ { aTarget: { sId: "m-a", sType: "m" }, sReason: null } ] },
      { aMarker: { sId: "s-b" }, sReason: null, vaRef: [ { aTarget: { sId: "m-a", sType: "m" }, sReason: null } ] }
    ]}
  });
  assert.strictEqual( JSON.parse( fRun([ "--next" ], aCodeSplitModel ).sOut ).candidate.kind, "code-split" );
  assert.match( JSON.parse( fRun([ "--next" ], aCodeSplitModel ).sOut ).instructions, /extraction boundaries/ );

  const aMergeModel = fBridgeModel([
    [ "s-LA", "s-LB", "s-LC" ], [ "s-LA", "s-LC" ], [ "s-LB", "s-LC", "s-LD" ],
    [ "s-LD", "s-LE" ], [ "s-LE" ]
  ], { sFilePrefix: "review" });
  const aMergeNext = JSON.parse( fRun([ "--next" ], aMergeModel ).sOut );
  assert.strictEqual( aMergeNext.candidate.kind, "specification-split" );
  assert.match( aMergeNext.instructions, /separate statements for X and Y/ );
  assert.match( aMergeNext.instructions, /code files in the reported partitions/ );
  assert.match( aMergeNext.instructions, /runtime paths the static scan cannot see/ );
  assert.match( aMergeNext.instructions, /necessary integration obligation/ );
});

// @proves s-d149sj
// @proves s-u8z26j
// @proves s-g3z6d7
// @proves s-4v1kam
// @proves s-ohlodn
// @proves s-pahj81
// @proves s-mifvnh
/* {#it-0ybjv8} */ test( "modularize refuses missing, superseded, and non-intent motive links", () => {
  const aCandidate = faRecommendations( fCandidateModel())[ 0 ];
  let sErr = "";
  const vaWritten = [];
  const fRun = ({
    sIntentId = "m-deci01", aModel = fCandidateModel(),
    sId = aCandidate.id, sDisposition = "will-not-act-upon",
    sNote = "keep boundary"
  } = {}) => {
    sErr = "";
    const nExit = fzMain([
      "--mark", sId, sDisposition, "--note", sNote,
      "--intent", sIntentId
    ], sRoot, () => {}, ( s ) => { sErr += s; }, {
      faContextModel: () => ({ sProblem: null, aModel }),
      vsIntentDir: [ "intent" ],
      fzWriteDecision: ( sRootForWrite, aRecord ) => { vaWritten.push( aRecord ); },
      faModuleReport: () => ({ modules: [] }),
      fzWriteModuleReport: () => {}
    });
    return { nExit, sErr };
  };
  assert.strictEqual( fRun({ sIntentId: "m-missing" }).nExit, 2 );
  assert.strictEqual( fRun({ sIntentId: "s-a" }).nExit, 2 );
  assert.strictEqual( fRun({ sIntentId: "m-deci01", aModel: fCandidateModel({
    vaSupersession: [ { sOld: "m-deci01", sNew: "m-repl01" } ]
  }) }).nExit, 2 );
  assert.strictEqual( fRun({ sId: "mod-0000000000000000" }).nExit, 2 );
  assert.strictEqual( fRun({ sDisposition: "not-a-disposition" }).nExit, 2 );
  assert.strictEqual( fRun({ sNote: " " }).nExit, 2 );
  const aChangedEvidence = fCandidateModel();
  aChangedEvidence.aLines.vaImplements[ 0 ].sId = "s-changed";
  const aChangedCandidate = faRecommendations( aChangedEvidence )[ 0 ];
  assert.notStrictEqual( aChangedCandidate.id, aCandidate.id,
    "changed evidence produces a different recommendation id" );
  const aStaleId = fRun({ sId: aCandidate.id, aModel: aChangedEvidence });
  assert.strictEqual( aStaleId.nExit, 2 );
  assert.match( aStaleId.sErr, /no open current recommendation/ );
  assert.strictEqual( fRun({
    aModel: fModel({ aLines: { vaImplements: [], vaTestedBy: [] }, vaCode: [] })
  }).nExit, 2, "a recommendation whose evidence disappeared is no longer markable" );
  assert.strictEqual( vaWritten.length, 0 );

  const aValid = fRun({ sNote: "reviewed evidence; keep boundary" });
  assert.strictEqual( aValid.nExit, 0, aValid.sErr );
  assert.strictEqual( vaWritten.length, 1 );
  assert.deepStrictEqual(
    [ vaWritten[ 0 ].disposition, vaWritten[ 0 ].note, vaWritten[ 0 ].intent_id ],
    [ "will-not-act-upon", "reviewed evidence; keep boundary", "m-deci01" ]
  );
  assert.deepStrictEqual( vaWritten[ 0 ].scope, {
    kind: aCandidate.kind, affected_paths: aCandidate.affected_paths
  });
});
