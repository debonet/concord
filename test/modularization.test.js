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

const sRoot = path.join( __dirname, "..", "tmp", "modularization-" + process.pid );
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

// @proves s-uvoyya
// @proves s-hwqitc
// @proves s-84nnom
/* {#ut-wabr8w} */ test( "module names reader validates persisted names", () => {
  const sNamesPath = path.join( sRoot, ".concord/module-names.json" );
  assert.deepStrictEqual( faReadModuleNames( sRoot ), {
    sProblem: null, nVersion: 4, aNames: {}, aLegacyNames: {}
  });
  fs.mkdirSync( path.dirname( sNamesPath ), { recursive: true });
  fs.writeFileSync( sNamesPath, JSON.stringify({
    version: 4, names: { "module-1234567890123456": "Stable Name" },
    legacy_names: { "composition-old": "Old Name" }
  }));
  assert.deepStrictEqual( faReadModuleNames( sRoot ), {
    sProblem: null, nVersion: 4,
    aNames: { "module-1234567890123456": "Stable Name" },
    aLegacyNames: { "composition-old": "Old Name" }
  });
  fs.writeFileSync( sNamesPath, JSON.stringify({
    version: 2, names: { "composition-a": "Core Area" }
  }));
  assert.deepStrictEqual( faReadModuleNames( sRoot ), {
    sProblem: null, nVersion: 2,
    aNames: { "composition-a": "Core Area" },
    aLegacyNames: { "composition-a": "Core Area" }
  });
  fs.writeFileSync( sNamesPath, "{ invalid json" );
  assert.match( faReadModuleNames( sRoot ).sProblem, /invalid or unreadable JSON/ );
  fs.writeFileSync( sNamesPath, JSON.stringify({ version: 99, names: {} }));
  assert.match( faReadModuleNames( sRoot ).sProblem, /invalid module names file/ );
  fs.writeFileSync( sNamesPath, JSON.stringify({ version: 2, names: [] }));
  assert.match( faReadModuleNames( sRoot ).sProblem, /invalid module names file/ );
});

// @proves s-hwqitc
// @proves s-84nnom
// @proves s-4x6zii
// @proves s-aec5x1
/* {#ut-mqan48} */ test( "legacy module names migrate by persistent anchor across spec and group changes", () => {
  const aModule = {
    id: "module-" + crypto.createHash( "sha256" )
      .update( JSON.stringify([ "module-anchor", "#im-01000000" ]) )
      .digest( "hex" ).slice( 0, 16 ),
    composition_id: "composition-current",
    implementation_group_ids: [ "#im-01000000", "#im-ffff0000" ]
  };
  const aNamesRead = {
    nVersion: 2,
    aNames: { "composition-before": "Access Layer" },
    aLegacyNames: { "composition-before": "Access Layer" }
  };
  const aPreviousReport = { modules: [{
    id: "module-bbbbbbbbbbbbbbbb",
    composition_id: "composition-before",
    implementation_group_ids: [ "#im-01000000", "#im-88888888" ]
  }] };
  const aMigrated = faModuleNamesForCurrent(
    aNamesRead, [ aModule ], aPreviousReport
  );
  assert.strictEqual( aMigrated.aNames[ aModule.id ], "Access Layer" );
  assert.strictEqual(
    aMigrated.aLegacyNames[ "composition-before" ], "Access Layer",
    "the old key is retained in the migration record"
  );
  assert.strictEqual( aMigrated.bChanged, true );
  const aNoAnchorMatch = faModuleNamesForCurrent( aNamesRead, [ {
    ...aModule, composition_id: "composition-before",
    implementation_group_ids: [ "#im-02000000" ]
  }], aPreviousReport );
  assert.deepStrictEqual( aNoAnchorMatch.aNames, {},
    "a legacy name is not guessed onto a different implementation group" );
});

// @proves s-zlyab9
/* {#ut-5rai3b} */ test( "decision writer persists each record under its recommendation id", () => {
  const aRecord = {
    version: 1,
    id: "mod-1234567890abcdef",
    evidence_fingerprint: "e".repeat( 64 ),
    disposition: "will-not-act-upon",
    note: "Reviewed evidence",
    intent_id: "m-review1",
    reviewed_at: "2026-12-09T12:00:00.000Z"
  };
  const sDir = path.join( sRoot, ".concord", "modularization-decisions" );
  fzWriteDecision( sRoot, aRecord );

  expect( fs.readdirSync( sDir )).toEqual([ aRecord.id + ".json" ]);
  expect( JSON.parse( fs.readFileSync(
    path.join( sDir, aRecord.id + ".json" ), "utf8"
  ))).toEqual( aRecord );

  fzWriteDecision( sRoot, { ...aRecord, note: "Updated review" });
  expect( fs.readdirSync( sDir )).toEqual([ aRecord.id + ".json" ]);
  expect( JSON.parse( fs.readFileSync(
    path.join( sDir, aRecord.id + ".json" ), "utf8"
  )).note ).toBe( "Updated review" );
});

// @proves s-kzu5e6
/* {#ut-svvww1} */ test( "module regions retain the stored implementation identity", () => {
  const aModel = fModel({
    aLines: { vaImplements: [{ sPath: "src/a.js", sReason: null,
      sId: "s-a", nSourceStartLine: 10, nSourceEndLine: 20,
      sImplementationId: "89abcdef" }], vaTestedBy: [] },
    vaCode: [{ sPath: "src/a.js", sText: "export const answer = 42;\n" }]
  });
  const aModule = faModules( aModel ).modules.find(( aEntry ) => (
    aEntry.specification_ids.includes( "s-a" )
  ));
  const aBefore = aModule.implementation_groups[ 0 ];
  aModel.aLines.vaImplements[ 0 ].sPath = "src/moved.js";
  aModel.aLines.vaImplements[ 0 ].nSourceStartLine = 30;
  aModel.aLines.vaImplements[ 0 ].nSourceEndLine = 45;
  aModel.vaCode[ 0 ].sPath = "src/moved.js";
  const aAfter = faModules( aModel ).modules.find(( aEntry ) => (
    aEntry.specification_ids.includes( "s-a" )
  )).implementation_groups[ 0 ];
  assert.strictEqual( aBefore.implementation_id, "#im-89abcdef" );
  assert.strictEqual( aAfter.implementation_id, aBefore.implementation_id );
  assert.strictEqual( aAfter.path, "src/moved.js" );
});

// @proves s-xaljji
// @proves s-aby0n5
// @proves s-5x8vfx
/* {#ut-ysvxbe} */ test( "split and merge module proposals preserve their source and result memberships", () => {
  const aModuleA = { id: "module-a", color: "hsl(1 2% 3%)",
    specification_ids: [ "s-a" ], files: [ "src/a.js" ],
    implementation_groups: [{ path: "src/a.js",
      specification_ids: [ "s-a" ], implementation_id: "#im-89abcdef" }] };
  const aModuleB = { id: "module-b", color: "hsl(4 5% 6%)",
    specification_ids: [ "s-b" ], files: [ "src/b.js" ],
    implementation_groups: [{ path: "src/b.js",
      specification_ids: [ "s-b" ], implementation_id: "#im-01234567" }] };
  const aSplitRecord = {
    id: "mod-aaaaaaaaaaaaaaaa", kind: "code-split",
    groups: [{ path: "src/a.js", paths: [ "src/a.js" ],
      specification_ids: [ "s-a" ], implementation_regions: [{
        path: "src/a.js", specification_ids: [ "s-a" ],
        implementation_id: "#im-89abcdef"
      }] }],
    affected_paths: [ "src/a.js" ], evidence_fingerprint: "a".repeat( 64 )
  };
  const aSplit = faProposedChanges([ aSplitRecord ], [ aModuleA ])[ 0 ];
  assert.deepStrictEqual({
    id: aSplit.id, kind: aSplit.kind, source_module_ids: aSplit.source_module_ids,
    affected_specification_ids: aSplit.affected_specification_ids,
    affected_paths: aSplit.affected_paths,
    evidence_fingerprint: aSplit.evidence_fingerprint, evidence: aSplit.evidence
  }, {
    id: aSplitRecord.id, kind: "split", source_module_ids: [ "module-a" ],
    affected_specification_ids: [ "s-a" ], affected_paths: [ "src/a.js" ],
    evidence_fingerprint: aSplitRecord.evidence_fingerprint, evidence: aSplitRecord
  });
  assert.deepStrictEqual({
    files: aSplit.result_modules[ 0 ].files,
    specification_ids: aSplit.result_modules[ 0 ].specification_ids,
    implementation_group_ids: aSplit.result_modules[ 0 ].implementation_group_ids
  }, {
    files: [ "src/a.js" ], specification_ids: [ "s-a" ],
    implementation_group_ids: [ "#im-89abcdef" ]
  });

  const aMergeRecord = {
    id: "mod-bbbbbbbbbbbbbbbb", kind: "module-merge",
    groups: [
      { path: "src/a.js", paths: [ "src/a.js" ], specification_ids: [ "s-a" ],
        implementation_regions: [{ path: "src/a.js", specification_ids: [ "s-a" ],
          implementation_id: "#im-89abcdef" }] },
      { path: "src/b.js", paths: [ "src/b.js" ], specification_ids: [ "s-b" ],
        implementation_regions: [{ path: "src/b.js", specification_ids: [ "s-b" ],
          implementation_id: "#im-01234567" }] }
    ],
    affected_paths: [ "src/a.js", "src/b.js" ], evidence_fingerprint: "b".repeat( 64 )
  };
  const aMerge = faProposedChanges([ aMergeRecord ], [ aModuleA, aModuleB ])[ 0 ];
  assert.deepStrictEqual({
    id: aMerge.id, kind: aMerge.kind, source_module_ids: aMerge.source_module_ids,
    affected_specification_ids: aMerge.affected_specification_ids,
    affected_paths: aMerge.affected_paths, evidence: aMerge.evidence
  }, {
    id: aMergeRecord.id, kind: "merge", source_module_ids: [ "module-a", "module-b" ],
    affected_specification_ids: [ "s-a", "s-b" ],
    affected_paths: [ "src/a.js", "src/b.js" ], evidence: aMergeRecord
  });
  assert.deepStrictEqual({
    files: aMerge.result_modules[ 0 ].files,
    specification_ids: aMerge.result_modules[ 0 ].specification_ids,
    implementation_group_ids: aMerge.result_modules[ 0 ].implementation_group_ids
  }, {
    files: [ "src/a.js", "src/b.js" ], specification_ids: [ "s-a", "s-b" ],
    implementation_group_ids: [ "#im-01234567", "#im-89abcdef" ]
  });
});

// @proves s-xaljji
// @proves s-4ysfoc
// @proves s-ul56pn
// @proves s-dwxrnh
/* {#ut-g08vpe} */ test( "module report reader accepts schema two identity records and rejects schema one", () => {
  const aReport = {
    schema_version: 2, graph_fingerprint: "a".repeat( 64 ),
    modules: [{ id: "module-0123456789abcdef", specification_ids: [ "s-a" ],
      files: [ "src/a.js" ], implementation_groups: [{ path: "src/a.js",
        start_line: 10, end_line: 20, implementation_id: "#im-89abcdef",
        specification_ids: [ "s-a" ], test_unit_ids: [ "#ut-abc123" ],
        integration_test_unit_ids: [ "#it-def456" ], test_paths: [ "test/a.test.js" ]
      }], name: null, color: "hsl(0 0% 50%)" }],
    unassigned_specification_ids: [], recommendations: []
  };
  const sPath = path.join( sRoot, ".concord", "modularization-report.json" );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, JSON.stringify( aReport ));
  assert.strictEqual( faReadModuleReport( sRoot ).sProblem, null );
  aReport.recommendations = [{
    id: "mod-aaaaaaaaaaaaaaaa", kind: "file-split",
    recommendation_kind: "specification-file-split",
    source_module_ids: [ "module-0123456789abcdef" ],
    source_colors: [{ id: "module-0123456789abcdef", color: "hsl(0 0% 50%)" }],
    result_modules: [{
      id: "file-partition-00000001", module_id: "module-0123456789abcdef",
      module_name: "Core", files: [ "specs/a.md" ],
      specification_ids: [ "s-a" ], source_statement_ids: [ "s-a" ],
      test_unit_ids: [], implementation_group_ids: [],
      color: "hsl(0 0% 50%)"
    }],
    affected_specification_ids: [ "s-a" ], affected_paths: [ "specs/a.md" ],
    evidence: {}
  }];
  fs.writeFileSync( sPath, JSON.stringify( aReport ));
  assert.strictEqual( faReadModuleReport( sRoot ).sProblem, null,
    "file-partition proposals use the current report schema" );
  aReport.recommendations = [];
  aReport.schema_version = 1;
  fs.writeFileSync( sPath, JSON.stringify( aReport ));
  assert.match( faReadModuleReport( sRoot ).sProblem,
    /invalid modularization report/ );
  aReport.schema_version = 2;
  aReport.modules[ 0 ].implementation_groups[ 0 ].test_unit_ids = [ "#it-def456" ];
  fs.writeFileSync( sPath, JSON.stringify( aReport ));
  assert.match( faReadModuleReport( sRoot ).sProblem,
    /invalid modularization report/ );
});

// @proves s-24b6lh
// @proves s-hij4vx
// @proves s-xaljji
// @proves s-dwxrnh
/* {#ut-f62vs0} */ test( "module report generation records its graph and complete module memberships", () => {
  const aModel = fModel({
    aLines: { vaImplements: [{ sPath: "src/a.js", sReason: null,
      sId: "s-a", nSourceStartLine: 10, nSourceEndLine: 20,
      sImplementationId: "89abcdef" }], vaTestedBy: [
      { sPath: "src/a.js", sReason: null, sTestUnitId: "ut-unit01",
        sTestKind: "unit", sTestPath: "test/a.test.js",
        nSourceStartLine: 10, nSourceEndLine: 20 },
      { sPath: "src/a.js", sReason: null, sTestUnitId: "it-integration01",
        sTestKind: "integration", sTestPath: "test/integration.test.js",
        nSourceStartLine: 10, nSourceEndLine: 20 }
    ] },
    vaCode: [{ sPath: "src/a.js", sText: "export const answer = 42;\n" }],
    vaMarker: [{ sType: "s", sId: "s-a", sPath: "specs/a.md", bMalformed: false }]
  });
  const aModule = faModules( aModel ).modules[ 0 ];
  const aOpen = [{ id: "mod-aaaaaaaaaaaaaaaa", kind: "code-split",
    groups: [{ path: "src/a.js", paths: [ "src/a.js" ],
      specification_ids: [ "s-a" ], implementation_regions: [{
        path: "src/a.js", specification_ids: [ "s-a" ],
        implementation_id: "#im-89abcdef"
      }] }], affected_paths: [ "src/a.js" ],
    evidence_fingerprint: "b".repeat( 64 ) }];
  const aReport = faModuleReport( aModel, aOpen, {
    [ aModule.id ]: "Core API"
  });
  const aNamedModule = aReport.modules[ 0 ];
  assert.strictEqual( aReport.schema_version, 2 );
  assert.match( aReport.graph_fingerprint, /^[a-f0-9]{64}$/ );
  assert.strictEqual(
    faModuleReport( aModel, aOpen ).graph_fingerprint,
    aReport.graph_fingerprint,
    "saved names do not change the deterministic graph fingerprint"
  );
  assert.deepStrictEqual({
    id: aNamedModule.id,
    specification_ids: aNamedModule.specification_ids,
    implementation_ids: aNamedModule.implementation_groups.map(( aGroup ) => (
      aGroup.implementation_id
    )),
    files: aNamedModule.files,
    color: aNamedModule.color,
    name: aNamedModule.name
  }, {
    id: aModule.id, specification_ids: [ "s-a" ],
    implementation_ids: [ "#im-89abcdef" ], files: [ "src/a.js" ],
    color: aModule.color, name: "Core API"
  });
  assert.deepStrictEqual({
    unit_test_ids: aNamedModule.implementation_groups[ 0 ].test_unit_ids,
    integration_test_unit_ids: aNamedModule.implementation_groups[ 0 ]
      .integration_test_unit_ids
  }, {
    unit_test_ids: [ "#ut-unit01" ],
    integration_test_unit_ids: [ "#it-integration01" ]
  });
  assert.strictEqual( aReport.recommendations[ 0 ].id, aOpen[ 0 ].id );
  assert.strictEqual( aReport.recommendations[ 0 ].kind, "split" );
  assert.deepStrictEqual(
    aReport.recommendations[ 0 ].result_modules[ 0 ].implementation_group_ids,
    [ "#im-89abcdef" ]
  );
});

// @proves s-l53jq1
// @proves s-rovmjx
// @proves s-t1x8ia
// @proves s-dn5cvy
// @proves s-zdhie5
// @proves s-4lyrs9
// @proves s-uoexoy
// @proves s-aoey0z
// @proves s-j8llok
// @proves s-q509ol
/* {#ut-7duoyk} */ test( "module inference uses implementation and dependency connectivity with stable names", () => {
  const aModel = fModel({
    aLines: { vaImplements: [
      { sPath: "src/a.js", sReason: null, sId: "s-a",
        nSourceStartLine: 10, nSourceEndLine: 20 },
      { sPath: "src/a.js", sReason: null, sId: "s-a2",
        nSourceStartLine: 30, nSourceEndLine: 40 },
      { sPath: "src/b.js", sReason: null, sId: "s-b",
        nSourceStartLine: 10, nSourceEndLine: 20 }
    ], vaTestedBy: [] },
    vaMarker: fModel().vaMarker.concat([
      { sType: "s", sId: "s-a2", sPath: "specs/a.md", bMalformed: false },
      { sType: "s", sId: "s-c", sPath: "specs/a.md", bMalformed: false }
    ]),
    vaCode: [
      { sPath: "src/a.js", sText: 'import "./helper.js";\n' },
      { sPath: "src/helper.js", sText: "export const helper = true;\n" },
      { sPath: "src/b.js", sText: "export const other = true;\n" }
    ]
  });
  const aModules = faModules( aModel );
  const aModuleA = aModules.modules.find(( aModule ) => (
    aModule.specification_ids.includes( "s-a" )
  ));
  const aModuleB = aModules.modules.find(( aModule ) => (
    aModule.specification_ids.includes( "s-b" )
  ));
  assert.deepStrictEqual( aModuleA.specification_ids, [ "s-a", "s-a2" ],
    "two implementation groups in one file belong to the same module" );
  assert.deepStrictEqual( aModuleA.files, [ "src/a.js", "src/helper.js" ],
    "a statically resolved local dependency joins its implementation module" );
  assert.deepStrictEqual( aModuleB.specification_ids, [ "s-b" ] );
  assert.notStrictEqual( aModuleA.id, aModuleB.id );
  assert.match( aModuleA.color, /^hsl\(/ );
  assert.notStrictEqual( aModuleA.color, aModuleB.color );
  assert.deepStrictEqual( aModules.unassigned_specification_ids, [ "s-c" ]);

  const aNames = { [ aModuleA.id ]: "Data Access" };
  const aNamed = faModules( aModel, aNames ).modules.find(( aModule ) => (
    aModule.id === aModuleA.id
  ));
  assert.strictEqual( aNamed.name, "Data Access" );

  const aShiftedModel = structuredClone( aModel );
  aShiftedModel.aLines.vaImplements.forEach(( aRegion ) => {
    aRegion.nSourceStartLine += 50;
    aRegion.nSourceEndLine += 50;
  });
  assert.deepStrictEqual(
    faModules( aShiftedModel ).modules.map(( aModule ) => aModule.id),
    aModules.modules.map(( aModule ) => aModule.id),
    "line shifts do not change deterministic module identities"
  );
  assert.deepStrictEqual(
    faModules( aShiftedModel ).modules.map(( aModule ) => aModule.color),
    aModules.modules.map(( aModule ) => aModule.color),
    "line shifts do not change deterministic module colors"
  );

  const aRelocatedModel = structuredClone( aModel );
  aRelocatedModel.aLines.vaImplements.filter(( aRegion ) => (
    aRegion.sPath === "src/a.js"
  )).forEach(( aRegion ) => { aRegion.sPath = "src/moved.js"; });
  aRelocatedModel.vaCode.find(( aFile ) => aFile.sPath === "src/a.js" ).sPath = "src/moved.js";
  const aRelocated = faModules( aRelocatedModel, aNames ).modules.find(( aModule ) => (
    aModule.specification_ids.includes( "s-a" )
  ));
  assert.strictEqual( aRelocated.id, aModuleA.id );
  assert.strictEqual( aRelocated.composition_id, aModuleA.composition_id );
  assert.strictEqual( aRelocated.name, "Data Access" );

  const aChangedModel = structuredClone( aModel );
  aChangedModel.aLines.vaImplements.push({ sPath: "src/a.js", sReason: null,
    sId: "s-new", nSourceStartLine: 10, nSourceEndLine: 20,
    sImplementationId: aModuleA.implementation_group_ids[ 0 ].slice( 4 ) });
  aChangedModel.aLines.vaImplements.push({ sPath: "src/a.js", sReason: null,
    sId: "s-a3", nSourceStartLine: 50, nSourceEndLine: 60,
    sImplementationId: "ffffffff" });
  aChangedModel.vaMarker.push({ sType: "s", sId: "s-new",
    sPath: "specs/a.md", bMalformed: false });
  aChangedModel.vaMarker.push({ sType: "s", sId: "s-a3",
    sPath: "specs/a.md", bMalformed: false });
  const aChanged = faModules( aChangedModel, aNames ).modules.find(( aModule ) => (
    aModule.specification_ids.includes( "s-a" )
  ));
  assert.notStrictEqual( aChanged.composition_id, aModuleA.composition_id );
  assert.strictEqual( aChanged.id, aModuleA.id,
    "specification membership does not change the module identity" );
  assert.strictEqual( aChanged.name, "Data Access",
    "a specification-only composition change retains the module name" );
  assert.strictEqual( aChanged.id, aModuleA.id,
    "adding a non-anchor implementation group preserves module identity" );
  assert.strictEqual( aNames[ aModuleA.id ], "Data Access" );
});







// @proves s-s4jv0j
// @proves s-hwqitc
// @proves s-1p6mbf
/* {#ut-ho9ugl} */ test( "modularize name branch saves the selected current module name", () => {
  const aModel = fModel({ aLines: { vaImplements: [], vaTestedBy: [] }, vaCode: [] });
  const aModule = { id: "module-aaaaaaaaaaaaaaaa", composition_id: "composition-a" };
  let aSaved = null, aWritten = null, sOut = "";
  const aDeps = {
    faContextModel: () => ({ sProblem: null, aModel }),
    faModules: () => ({ modules: [ aModule ] }),
    faReadModuleNames: () => ({ sProblem: null, aNames: {} }),
    fzSaveModuleName: ( ...aArgs ) => {
      aSaved = aArgs;
      aArgs[ 1 ][ aArgs[ 3 ] ] = aArgs[ 4 ];
    },
    faModuleReport: () => ({ modules: [] }),
    fzWriteModuleReport: ( ...aArgs ) => { aWritten = aArgs; },
    vsIntentDir: [ "intent" ]
  };
  const fRun = ( sName ) => fzMain(
    [ "--name", aModule.id, sName ], sRoot,
    ( s ) => { sOut += s; }, () => {}, aDeps
  );
  const nExit = fRun( "Core Area" );
  assert.strictEqual( nExit, 0 );
  assert.deepStrictEqual( aSaved, [
    sRoot, { [ aModule.id ]: "Core Area" }, {}, aModule.id, "Core Area"
  ]);
  assert.deepStrictEqual( aWritten, [ sRoot, { modules: [] } ]);
  assert.deepStrictEqual( JSON.parse( sOut ), {
    saved: true, module_id: aModule.id, name: "Core Area"
  });
  const sSavedNames = JSON.stringify( aSaved );
  const sWrittenReport = JSON.stringify( aWritten );
  assert.strictEqual( fzMain([
    "--name", "module-0000000000000000", "Unknown"
  ], sRoot, () => {}, () => {}, {
    faContextModel: () => ({ sProblem: null, aModel }),
    faModules: () => ({ modules: [ aModule ] }),
    fzSaveModuleName: ( ...aArgs ) => { aSaved = aArgs; },
    fzWriteModuleReport: ( ...aArgs ) => { aWritten = aArgs; },
    vsIntentDir: [ "intent" ]
  }), 2 );
  assert.strictEqual( JSON.stringify( aSaved ), sSavedNames );
  assert.strictEqual( JSON.stringify( aWritten ), sWrittenReport );
});



// @proves s-1rmjts
/* {#ut-xomp49} */ test( "modularize stops when module names cannot be read", () => {
  const sReportPath = path.join( sRoot, ".concord/modularization-report.json" );
  fs.mkdirSync( path.dirname( sReportPath ), { recursive: true });
  fs.writeFileSync( sReportPath, "preserve existing report", "utf8" );
  let sOut = "", sErr = "";
  const sProblem = ".concord/module-names.json: unreadable";
  const nExit = fzMain( [], sRoot, ( s ) => { sOut += s; },
    ( s ) => { sErr += s; }, {
      faContextModel: () => ({ sProblem: null, aModel: fModel() }),
      faReadModuleNames: () => ({ sProblem, aNames: {} }),
      vsIntentDir: [ "intent" ]
    });
  assert.strictEqual( nExit, 2 );
  assert.strictEqual( sErr, "modularize: " + sProblem + "\n" );
  assert.strictEqual( sOut, "" );
  assert.strictEqual(
    fs.readFileSync( sReportPath, "utf8" ), "preserve existing report"
  );
});





// @proves s-mivaqb
/* {#ut-hjzlqk} */ test( "a dependency on a local file with no reader is reported, not linked", () => {
  const aModel = fBridgeModel([
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ], { maSourceText: {
    "src/group-1.js": 'import "./settings.json";\n'
  }});
  aModel.aFiles = {
    aConfig: { vsDirRead: [ "src" ], vaSuite: [] },
    fvsPathFile: () => [
      ...aModel.vaCode.map(( aFile ) => aFile.sPath),
      "src/settings.json"
    ]
  };
  const aRecommendation = faRecommendations( aModel ).find(( aEntry ) => (
    aEntry.kind === "specification-split"
  ));
  assert.ok( aRecommendation.unexamined_dependencies.some(( aItem ) => (
    aItem.sSpecifier === "./settings.json"
      && aItem.sReason.includes( "no Concord code reader" )
  )));
  assert.ok( aRecommendation.dependency_edges.every(( aItem ) => (
    aItem.target_path !== "src/settings.json"
  )));
});



// @proves s-pnavjm
// @proves s-9i97pn
// @proves s-63p7d2
// @proves s-vd3cy2
// @proves s-dp7dk9
// @proves s-y01qso
// @proves s-e9tqv6
// @proves s-4v1kam
/* {#ut-3uq7ou} */ test( "state honors decision identity, scope, deferral head, and superseded motives", () => {
  const aCandidate = {
    id: "mod-0000000000000001",
    evidence_fingerprint: "a".repeat( 64 ),
    kind: "code-split",
    affected_paths: [ "src/a.js" ]
  };
  const aOtherCandidate = {
    ...aCandidate,
    id: "mod-0000000000000002",
    evidence_fingerprint: "b".repeat( 64 ),
    affected_paths: [ "src/b.js" ]
  };
  const sDir = path.join( sRoot, ".concord", "modularization-decisions" );
  const fWrite = ( aRecord ) => {
    fs.mkdirSync( sDir, { recursive: true });
    fs.writeFileSync( path.join( sDir, aRecord.id + ".json" ),
      JSON.stringify( aRecord ));
  };
  const fRecord = ( aOverride = {} ) => ({
    version: 2,
    id: aCandidate.id,
    evidence_fingerprint: aCandidate.evidence_fingerprint,
    disposition: "acted-upon",
    note: "reviewed decision state",
    reviewed_at: "2026-12-09T12:00:00.000Z",
    intent_id: "m-deci01",
    scope: { kind: aCandidate.kind, affected_paths: aCandidate.affected_paths },
    ...aOverride
  });
  const aModel = fCandidateModel();
  let cHead = 0;
  const fHead = () => { cHead++; return "head-a"; };
  const aDeps = { aModel, vsIntentDir: [ "intent" ], fsHead: fHead };

  assert.deepStrictEqual( faState( sRoot, [ aCandidate ], aDeps ).vaOpen,
    [ aCandidate ], "without a record the recommendation remains open" );
  assert.strictEqual( cHead, 0, "state does not read HEAD unless a current deferral needs it" );

  fWrite({
    version: 1,
    id: aCandidate.id,
    evidence_fingerprint: aCandidate.evidence_fingerprint,
    disposition: "will-not-act-upon",
    note: "legacy decision without a human motive",
    reviewed_at: "2026-12-09T12:00:00.000Z",
    scope: { kind: aCandidate.kind, affected_paths: aCandidate.affected_paths }
  });
  assert.deepStrictEqual( faState( sRoot, [ aCandidate ], aDeps ).vaOpen,
    [ aCandidate ], "a legacy decision without a motive does not satisfy the gate" );
  const aChangedSameScopeWithoutIntent = {
    ...aCandidate,
    id: "mod-0000000000000003",
    evidence_fingerprint: "c".repeat( 64 )
  };
  assert.deepStrictEqual(
    faState( sRoot, [ aChangedSameScopeWithoutIntent ], aDeps ).vaOpen,
    [ aChangedSameScopeWithoutIntent ],
    "a legacy decision without a motive does not suppress the same scope"
  );

  fWrite( fRecord({ disposition: "will-not-act-upon" }) );
  assert.deepStrictEqual( faState( sRoot, [ aCandidate ], aDeps ).vaOpen, [],
    "a current will-not decision satisfies its matching scope" );
  assert.deepStrictEqual( faState( sRoot, [ aOtherCandidate ], aDeps ).vaOpen,
    [ aOtherCandidate ], "a decision for one scope does not suppress another" );
  assert.deepStrictEqual( faState( sRoot, [{ ...aCandidate,
    id: "mod-0000000000000003", evidence_fingerprint: "c".repeat( 64 ) }], aDeps ).vaOpen,
  [], "a current will-not intent suppresses the same scope across evidence changes" );

  fWrite( fRecord({ disposition: "acted-upon" }) );
  assert.deepStrictEqual( faState( sRoot, [ aCandidate ], aDeps ).vaOpen, [] );
  assert.deepStrictEqual( faState( sRoot, [{ ...aCandidate,
    evidence_fingerprint: "d".repeat( 64 ) }], aDeps ).vaOpen,
  [{ ...aCandidate, evidence_fingerprint: "d".repeat( 64 ) }],
  "acted-upon applies only to its recorded evidence fingerprint" );
  assert.deepStrictEqual( faState( sRoot, [ aOtherCandidate ], aDeps ).vaOpen,
    [ aOtherCandidate ], "acted-upon does not satisfy a different recommendation id" );

  fWrite( fRecord({ disposition: "defer-and-ask-later", head: "head-a" }) );
  assert.deepStrictEqual( faState( sRoot, [ aCandidate ], aDeps ).vaOpen, [] );
  assert.deepStrictEqual( faState( sRoot, [ aCandidate ], {
    ...aDeps, fsHead: () => "head-b"
  }).vaOpen, [ aCandidate ], "a deferral expires when HEAD changes" );
  assert.deepStrictEqual( faState( sRoot, [ aCandidate ], {
    ...aDeps, fsHead: () => null
  }).vaOpen, [ aCandidate ], "an unknown HEAD cannot satisfy a deferral" );

  fWrite( fRecord({ disposition: "will-not-act-upon" }) );
  const aSuperseded = faState( sRoot, [ aCandidate ], {
    ...aDeps,
    aModel: fCandidateModel({
      vaSupersession: [ { sOld: "m-deci01", sNew: "m-repl01" } ]
    })
  });
  assert.deepStrictEqual( aSuperseded.vaOpen, [ aCandidate ],
    "a superseded motive no longer satisfies the decision" );
  assert.deepStrictEqual( aSuperseded.vaSupersededIntent, [{
    intent_id: "m-deci01",
    note: "reviewed decision state",
    scope: { kind: "code-split", affected_paths: [ "src/a.js" ] },
    motive_text: "Keep this reviewed boundary.",
    superseded_by: [ { id: "m-repl01", text: "Reopen this boundary review." } ]
  }]);
});

// @proves s-yz6h5a
// @proves s-vbfb1e
/* {#ut-kmjxcc} */ test( "decision reader accepts legacy records and refuses invalid records", () => {
  const sDir = path.join( sRoot, ".concord", "modularization-decisions" );
  fs.mkdirSync( sDir, { recursive: true });
  const aLegacyRecord = {
    version: 1,
    id: "mod-0000000000000001",
    evidence_fingerprint: "a".repeat( 64 ),
    disposition: "will-not-act-upon",
    note: "legacy decision",
    reviewed_at: "2026-12-09T12:00:00.000Z"
  };
  fs.writeFileSync( path.join( sDir, aLegacyRecord.id + ".json" ),
    JSON.stringify( aLegacyRecord ));
  const aRead = faReadDecisions( sRoot );
  assert.strictEqual( aRead.sProblem, null );
  assert.deepStrictEqual( aRead.maRecord.get( aLegacyRecord.id ), aLegacyRecord,
    "legacy records without motive links remain readable" );

  fs.writeFileSync( path.join( sDir, "bad.json" ), "{}\n" );
  assert.match( faReadDecisions( sRoot ).sProblem,
    /invalid modularization decision record/ );
});

// @proves s-odupqk
// @proves s-pahj81
// @proves s-mifvnh
// @proves s-ic7fjv
// @proves s-td03xk
// @proves s-c3utlq
// @proves s-vo6jpg
// @proves s-wtdlie
// @proves s-4wtp34
// @proves s-am67mn
// @proves s-35vd1v
// @proves s-phvg1s
// @proves s-en28jf
// @proves s-if5ad2
// @proves s-s7yq4d
// @proves s-lfuv1c
// @proves s-i088ic
// @proves s-m8a5yo
/* {#ut-0m026p} */ test( "module report writer persists only the derived report", () => {
  const vsProtected = [
    [ "specs/kept.md", "specification contents\n" ],
    [ "src/kept.js", "source contents\n" ],
    [ "test/kept.test.js", "test contents\n" ],
    [ ".concord/module-names.json", "saved names sentinel\n" ],
    [ ".concord/modularization-decisions/kept.txt", "decision directory contents\n" ]
  ];
  for( const [ sRelative, sContents ] of vsProtected ){
    const sPath = path.join( sRoot, sRelative );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, sContents );
  }
  const aModel = fModel({
    aLines: { vaImplements: [{ sPath: "src/kept.js", sReason: null,
      sId: "s-a", nSourceStartLine: 1, nSourceEndLine: 2,
      sImplementationId: "89abcdef" }], vaTestedBy: [] },
    vaCode: [{ sPath: "src/kept.js", sText: "export const kept = true;\n" }]
  });
  const aModule = faModules( aModel ).modules[ 0 ];
  const aReport = faModuleReport( aModel, [], {
    [ aModule.id ]: "Kept Module"
  });
  assert.strictEqual( aReport.modules[ 0 ].name, "Kept Module" );
  const { fzWriteModuleReport, sModuleReportPath } = require(
    "../scripts/modularization.js"
  );

  fzWriteModuleReport( sRoot, aReport );

  assert.deepStrictEqual(
    JSON.parse( fs.readFileSync( path.join( sRoot, sModuleReportPath ), "utf8" )),
    aReport
  );
  for( const [ sRelative, sContents ] of vsProtected ){
    assert.strictEqual( fs.readFileSync( path.join( sRoot, sRelative ), "utf8" ), sContents );
  }
});

// @proves s-odupqk
// @proves s-sz5ark
// @proves s-89wbi1
// @proves s-mifvnh
// @proves s-ic7fjv
// @proves s-td03xk
// @proves s-c3utlq
// @proves s-vo6jpg
// @proves s-4wtp34
// @proves s-am67mn
// @proves s-35vd1v
// @proves s-phvg1s
// @proves s-51y3b0
// @proves s-e9tqv6
/* {#ut-8exyir} */ test( "modularize review output explains evidence and keeps view separate from queue advancement", () => {
  const aCandidate = faRecommendations( fCandidateModel())[ 0 ];
  let sOut = "", sErr = "";
  const fRun = ( vsArg, aModel = fCandidateModel() ) => {
    sOut = ""; sErr = "";
    const nExit = fzMain( vsArg, sRoot, ( s ) => { sOut += s; },
      ( s ) => { sErr += s; }, {
        faContextModel: () => ({ sProblem: null, aModel }),
        vsIntentDir: [ "intent" ],
        fsHead: () => "head-current"
      });
    return { nExit, sOut, sErr };
  };

  const aNext = fRun([ "--next" ]);
  assert.strictEqual( aNext.nExit, 0, aNext.sErr );
  const aNextJson = JSON.parse( aNext.sOut );
  assert.strictEqual( aNextJson.candidate.id, aCandidate.id );
  assert.match( aNextJson.instructions, /Review this specification-split recommendation/ );
  assert.match( aNextJson.instructions, /only detected connector/ );
  assert.match( aNextJson.instructions, /dynamic, indirect, generated, or runtime paths/i );
  assert.match( aNextJson.instructions, /necessary integration obligation/ );
  assert.match( aNextJson.instructions,
    /Present acted-upon, will-not-act-upon and defer-and-ask-later/ );
  assert.match( aNextJson.instructions, /wait for the human's decision/ );
  assert.match( aNextJson.instructions, /final decision and rationale verbatim as a new motive/ );

  const aViewed = fRun([ "--view", aCandidate.id ]);
  assert.strictEqual( aViewed.nExit, 0, aViewed.sErr );
  const aViewJson = JSON.parse( aViewed.sOut );
  assert.strictEqual( aViewJson.view_only, true );
  assert.strictEqual( aViewJson.remaining_count, aNextJson.remaining_count );
  assert.match( aViewJson.instructions, /read-only view/ );
  assert.strictEqual( fRun([ "--next" ]).sOut, aNext.sOut,
    "viewing the current recommendation leaves the next result unchanged" );
  assert.strictEqual( fRun([ "--view", "mod-0000000000000000" ]).nExit, 2 );

  fzWriteDecision( sRoot, {
    version: 2, id: aCandidate.id,
    evidence_fingerprint: aCandidate.evidence_fingerprint,
    disposition: "defer-and-ask-later", note: "wait for review",
    reviewed_at: new Date().toISOString(), intent_id: "m-deci01",
    scope: aCandidate.scope, head: "head-before"
  });
  const aDeferred = JSON.parse( fRun([ "--next" ]).sOut );
  assert.match( aDeferred.instructions, /ask the human whether to act/i );
  assert.strictEqual( aDeferred.previous_deferral.deferred_at_head, "head-before" );

  fzWriteDecision( sRoot, {
    version: 2, id: aCandidate.id,
    evidence_fingerprint: aCandidate.evidence_fingerprint,
    disposition: "will-not-act-upon", note: "keep boundary",
    reviewed_at: new Date().toISOString(), intent_id: "m-deci01",
    scope: aCandidate.scope, head: "head-current"
  });
  const aSuperseded = fCandidateModel({
    vaSupersession: [ { sOld: "m-deci01", sNew: "m-repl01" } ]
  });
  const aReopened = JSON.parse( fRun([ "--next" ], aSuperseded ).sOut );
  assert.strictEqual( aReopened.previous_intent.intent_id, "m-deci01" );
  assert.deepStrictEqual( aReopened.previous_intent.superseded_by, [
    { id: "m-repl01", text: "Reopen this boundary review." }
  ]);
  assert.match( aReopened.instructions, /prior boundary motive.*was superseded/i );
});



// @proves s-u8z26j
// @proves s-4v1kam
// @proves s-g3z6d7
// @proves s-ohlodn
// @proves s-d149sj
// @proves s-pahj81
// @proves s-mifvnh
/* {#ut-z18ax4} */ test( "modularize records the selected disposition and human intent", () => {
  const aModel = fCandidateModel();
  const aCandidate = faRecommendations( aModel )[ 0 ];
  const vaWritten = [];
  const fRun = ({
    sId = aCandidate.id, sDisposition = "acted-upon",
    sIntentId = "m-deci01", aMarkModel = aModel
  } = {}) => {
    let sOutput = "", sError = "";
    const nExit = fzMain([
      "--mark", sId, sDisposition,
      "--note", `Reviewed implementation evidence; ${sDisposition}.`,
      "--intent", sIntentId
    ], sRoot, ( s ) => { sOutput += s; }, ( s ) => { sError += s; }, {
      faContextModel: () => ({ sProblem: null, aModel: aMarkModel }),
      vsIntentDir: [ "intent" ],
      fsHead: () => "head-a",
      fzWriteDecision: ( sRootForWrite, aRecord ) => {
        vaWritten.push( aRecord );
      },
      faModuleReport: () => ({ modules: [] }),
      fzWriteModuleReport: () => {}
    });
    return { nExit, sOutput, sError };
  };

  assert.strictEqual( fRun({ sId: "mod-0000000000000000" }).nExit, 2,
    "an unknown recommendation is refused" );
  assert.strictEqual( fRun({ sDisposition: "not-a-disposition" }).nExit, 2,
    "a disposition outside the supported set is refused" );
  const aMissingIntentModel = {
    ...aModel, vaMarker: aModel.vaMarker.filter(( aMarker ) => aMarker.sType !== "m")
  };
  assert.strictEqual( fRun({ aMarkModel: aMissingIntentModel }).nExit, 2,
    "a missing motive is refused" );
  const aSupersededIntentModel = {
    ...aModel, vaSupersession: [ { sOld: "m-deci01", sNew: "m-repl01" } ]
  };
  assert.strictEqual( fRun({ aMarkModel: aSupersededIntentModel }).nExit, 2,
    "a superseded motive is refused" );
  const aChangedEvidenceModel = fCandidateModel();
  aChangedEvidenceModel.aLines.vaImplements[ 0 ].sId = "s-changed";
  assert.strictEqual( fRun({ aMarkModel: aChangedEvidenceModel }).nExit, 2,
    "a recommendation id from changed evidence is refused" );
  assert.strictEqual( vaWritten.length, 0,
    "rejected marks do not write a decision" );

  const vaDisposition = [
    "acted-upon", "will-not-act-upon", "defer-and-ask-later"
  ];

  vaDisposition.forEach(( sDisposition ) => {
    const sNote = `Reviewed implementation evidence; ${sDisposition}.`;
    const aResult = fRun({ sDisposition });

    assert.strictEqual( aResult.nExit, 0, aResult.sError );
    assert.deepStrictEqual( JSON.parse( aResult.sOutput ), {
      recorded: true,
      recommendation_id: aCandidate.id,
      disposition: sDisposition,
      intent_id: "m-deci01",
      remaining_count: faRecommendations( aModel ).length - 1
    });
  });

  assert.deepStrictEqual(
    vaWritten.map(( aRecord ) => [
      aRecord.disposition, aRecord.note, aRecord.intent_id, aRecord.head || null
    ]),
    vaDisposition.map(( sDisposition ) => [
      sDisposition,
      `Reviewed implementation evidence; ${sDisposition}.`,
      "m-deci01",
      sDisposition === "defer-and-ask-later" ? "head-a" : null
    ])
  );
});
