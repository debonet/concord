"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faModulesFromAcceptedMap } = require( "../scripts/tree-accepted-map.js" );
const { fzTree } = require( "../scripts/tree.js" );

const fModel = () => {
  const sModuleRoot = "modules/alpha";
  const aMarker = { sType: "s", sId: "s-aaaaaa", sPath: sModuleRoot + "/spec/a.md",
    sText: "A is owned by its module.", bMalformed: false, bPlaceholder: false };
  const aCall = { sKind: "test", sName: "A works", sUnitId: "ut-aaaaaa",
    sTestKind: "unit", sPath: sModuleRoot + "/test/a.test.js", nLine: 1,
    nFirstLine: 2, nLastLine: 4, vaStmtLinked: [ aMarker ], vaStmt: [ aMarker ] };
  return {
    vaMarker: [ aMarker ],
    vaSpecParsed: [{ sPath: sModuleRoot + "/spec/a.md", sText: "{#s-aaaaaa} A is owned.\n",
      vaMarker: [ aMarker ] }],
    aRootRefs: { vaList: [] },
    aLines: {
      vaImplements: [{ sPath: sModuleRoot + "/src/a.js", sPathCode: null, sReason: null,
        sId: "s-aaaaaa", sImplementationId: "12345678",
        nSourceStartLine: 1, nSourceEndLine: 2, bFileWide: false }],
      vaTestedBy: [{ sPath: "src/a.js", sPathCode: null, sReason: null,
        sTestUnitId: "ut-aaaaaa", sTestKind: "unit",
        sTestPath: sModuleRoot + "/test/a.test.js", nSourceStartLine: 1, nSourceEndLine: 2 }]
    },
    vaCode: [{ sPath: sModuleRoot + "/src/a.js", sText: "export const a = 1;\n" }],
    vaCallTest: [ aCall ],
    vaTestParsed: [{ sPath: sModuleRoot + "/test/a.test.js", sText: "test body\n",
      vaCall: [ aCall ] }]
  };
};

const fMap = () => ({
  schema_version: 2,
  modules: [{
    id: "module-aaaaaaaaaaaaaaaa", name: "Accepted Core",
    purpose: "Owns A.", directory: "modules/alpha",
    dependencies: []
  }],
  reviewed_external_dependencies: [], pending_remediation: [],
  accepted_proposal_id: "mod-accepted", retired_modules: []
});

const fRun = ( bAcceptedMap, aModelOverride = null, aMapOverride = null ) => {
  const sTmp = path.join( __dirname, "../../../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-tree-ownership-" ));
  try {
    const aModel = aModelOverride || fModel();
    const aMap = bAcceptedMap ? ( aMapOverride || fMap()) : null;
    if( aMap ){
      fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
      fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ),
        JSON.stringify( aMap ));
    }
    const aReader = { aConfig: { dirs_intents: [] }, fvsDirExpanded: () => [] };
    const sOutput = "tmp/tree.html";
    let sOut = "", sErr = "";
    const nExit = fzTree([ "--output", sOutput ], sRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
        faTreeModel: () => ({ sProblem: null, aModel, reader: aReader }),
      });
    assert.strictEqual( nExit, 0, sErr );
    assert.strictEqual( sOut, sOutput + "\n" );
    return fs.readFileSync( path.join( sRoot, sOutput ), "utf8" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
};

const faGraph = ( sHtml ) => JSON.parse(
  sHtml.match( /<script type="application\/json" id="graph-data">([\s\S]*?)<\/script>/ )[ 1 ]
);

// @proves s-d9v2hp
/* {#ut-dqe8yl} */ test( "tree reports cross-module relationships without merging module ownership", () => {
  const aModel = fModel();
  aModel.vaCode[ 0 ].sPath = "modules/beta/src/a.js";
  aModel.aLines.vaImplements[ 0 ].sPath = aModel.vaCode[ 0 ].sPath;
  const aMap = fMap();
  aMap.modules = [
      { id: "module-aaaaaaaaaaaaaaaa", name: "Spec Module", purpose: "Owns specs.",
        directory: "modules/alpha", dependencies: [] },
      { id: "module-bbbbbbbbbbbbbbbb", name: "Code Module", purpose: "Owns code.",
        directory: "modules/beta", dependencies: [] }
  ];
  const sHtml = fRun( true, aModel, aMap );
  assert.ok( sHtml.includes( "Spec Module / Code Module" ));
  assert.ok( sHtml.includes( "across module directories" ));
  const aGraph = faGraph( sHtml );
  assert.strictEqual( aGraph.vaModule.length, 2 );
  assert.ok( aGraph.vaModule[ 0 ].implementation_group_ids.length === 0 );
});

// @proves s-agwj07
// @proves s-ykfg0k
// @proves s-p3h2fz
/* {#ut-vi1swg} */ test( "tree renders accepted module ownership when a map exists", () => {
  const sHtml = fRun( true );
  assert.ok( sHtml.includes( "module-aaaaaaaaaaaaaaaa" ));
  assert.ok( sHtml.includes( "Accepted Core" ));
  const aModule = faGraph( sHtml ).vaModule[ 0 ];
  assert.ok( aModule.files.includes(
    "modules/alpha/src/a.js"
  ));
  assert.deepStrictEqual( aModule.implementation_group_ids, [ "#im-12345678" ]);
  assert.deepStrictEqual( aModule.unit_test_ids, [ "#ut-aaaaaa" ]);
  const aGraph = faGraph( sHtml );
  assert.strictEqual( aGraph.module_ownership_source,
    "accepted directory-root module map" );
  assert.match( aGraph.accepted_module_map_fingerprint, /^[a-f0-9]{64}$/ );
});

// @proves s-agwj07
/* {#ut-b014go} */ test( "tree shows no modules when no accepted map exists", () => {
  const sHtml = fRun( false );
  assert.ok( !sHtml.includes( "Accepted Core" ));
  assert.deepStrictEqual( faGraph( sHtml ).vaModule, [] );
  assert.ok( sHtml.includes( "concord propose-modules --prompt" ));
});

// @proves s-hy74j6
// @proves s-ykfg0k
// @proves s-h2k6mv
// @proves s-r7k2mc
/* {#ut-r7cm2k} */ test( "accepted modules retain their persisted identity and name in the tree view", () => {
  const aModules = faModulesFromAcceptedMap( fModel(), fMap() );
  assert.strictEqual( aModules.modules.length, 1 );
  assert.strictEqual( aModules.modules[ 0 ].id, "module-aaaaaaaaaaaaaaaa" );
  assert.strictEqual( aModules.modules[ 0 ].name, "Accepted Core" );
  assert.deepStrictEqual( aModules.modules[ 0 ].implementation_group_ids,
    [ "#im-12345678" ] );
});

// @proves s-b3b298
/* {#ut-amap03} */ test( "nested module ownership excludes child files from the parent and preserves hierarchy", () => {
  const aModel = fModel();
  const sChildPath = "modules/alpha/modules/private-child/spec/child.md";
  const aChildMarker = { sType: "s", sId: "s-child1", sPath: sChildPath,
    bMalformed: false, bPlaceholder: false };
  aModel.vaMarker.push( aChildMarker );
  aModel.vaSpecParsed.push({ sPath: sChildPath, sText: "{#s-child1} Child.\n",
    vaMarker: [ aChildMarker ] });
  const aMap = fMap();
  aMap.modules.push({ id: "module-bbbbbbbbbbbbbbbb", name: "Private Child",
    purpose: "Child-owned work.", directory: "modules/alpha/modules/private-child",
    parent_module_id: "module-aaaaaaaaaaaaaaaa", dependencies: [] });
  const { modules } = faModulesFromAcceptedMap( aModel, aMap );
  const aParent = modules.find(( aModule ) => aModule.id === "module-aaaaaaaaaaaaaaaa" );
  const aChild = modules.find(( aModule ) => aModule.id === "module-bbbbbbbbbbbbbbbb" );
  assert.strictEqual( aChild.parent_module_id, aParent.id );
  assert.ok( aParent.specification_ids.includes( "s-aaaaaa" ));
  assert.ok( !aParent.specification_ids.includes( "s-child1" ));
  assert.deepStrictEqual( aChild.specification_ids, [ "s-child1" ]);
  assert.ok( !aParent.files.includes( sChildPath ));
  assert.ok( aChild.files.includes( sChildPath ));
});

// @proves s-hy74j6
// @proves s-h2k6mv
// @proves s-r7k2mc
/* {#ut-amap02} */ test( "accepted roots and explicit source files derive only valid owned artifacts", () => {
  const aModel = fModel();
  const aOutside = { sType: "s", sId: "s-outside", sPath: "docs/outside.md",
    bMalformed: false, bPlaceholder: false };
  aModel.vaMarker.push( aOutside,
    { sType: "s", sId: "s-malformed", sPath: "src/owned.js", bMalformed: true },
    { sType: "s", sId: "s-placeholder", sPath: "src/owned.js", bPlaceholder: true });
  aModel.vaCode[ 0 ].sPath = "src/owned.js";
  aModel.aLines.vaImplements[ 0 ].sPath = "src/owned.js";
  const aUnit = { sKind: "test", sUnitId: "#ut-owned", sTestKind: "unit",
    sPath: "test/owned.test.js" };
  const aIntegration = { ...aUnit, sUnitId: "#it-cross", sTestKind: "integration" };
  const aUnclassified = { ...aUnit, sUnitId: "#t-legacy", sTestKind: "unclassified" };
  aModel.vaCallTest = [ aUnit, aIntegration, aUnclassified ];

  const aMap = fMap();
  aMap.modules[ 0 ].directory = "modules\\alpha";
  aMap.modules[ 0 ].source_files = [ "src/owned.js", "test/owned.test.js" ];
  const { modules, unassigned_specification_ids } = faModulesFromAcceptedMap( aModel, aMap );
  const [ aModule ] = modules;

  expect( aModule.files ).toEqual(expect.arrayContaining([
    "modules/alpha/spec/a.md",
    "src/owned.js",
    "test/owned.test.js"
  ]));
  expect( aModule.implementation_files ).toEqual([ "src/owned.js" ]);
  expect( aModule.specification_ids ).toContain( "s-aaaaaa" );
  expect( aModule.specification_ids ).not.toEqual(expect.arrayContaining([
    "s-malformed", "s-placeholder", "s-outside"
  ]));
  expect( aModule.unit_test_ids ).toEqual([ "#ut-owned" ]);
  expect( aModule.implementation_groups[ 0 ].path ).toBe( "src/owned.js" );
  expect( unassigned_specification_ids ).toContain( "s-outside" );
});
