"use strict";

const assert = require( "assert" );
const { faDependenciesByFile } = require(
  "../scripts/modularization-dependencies.js"
);

const fDependencyGraph = () => {
  const vaSpecIdsByGroup = [
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ];
  const vaRegion = vaSpecIdsByGroup.map(( vsSpecification, nGroup ) => ({
    path: `src/group-${nGroup + 1}.js`,
    start_line: 1,
    end_line: 4,
    implementation_id: `#im-${String( nGroup + 1 ).padStart( 8, "0" )}`,
    specification_ids: vsSpecification,
    test_unit_ids: [],
    integration_test_unit_ids: [],
    test_paths: []
  }));
  const vsSpecId = Array.from( new Set( vaSpecIdsByGroup.flat()));
  const maText = new Map( vaRegion.map(( aRegion ) => [
    aRegion.path, "export const behavior = true;\n"
  ]));
  maText.set( "src/group-1.js", 'import "./group-2.js";\n' );
  maText.set( "src/group-4.js", [
    'import "./missing.js";',
    'import "../../outside.js";',
    "import(makePath());",
    'import "./settings.json";'
  ].join( "\n" ) + "\n" );
  const aModel = {
    aLines: { vaImplements: vaRegion.map(( aRegion ) => ({
      sPath: aRegion.path, sReason: null,
      sId: aRegion.specification_ids[ 0 ]
    }))},
    vaMarker: vsSpecId.map(( sId ) => ({
      sType: "s", sId, sPath: `specs/${sId}.md`,
      sText: `Contract for ${sId}.`, bMalformed: false
    })),
    aRootRefs: { vaList: vsSpecId.map(( sId ) => ({
      aMarker: { sId }, sReason: null,
      vaRef: [{ aTarget: { sId: `m-${sId}`, sType: "m" }, sReason: null }]
    }))},
    vaCode: vaRegion.map(( aRegion ) => ({
      sPath: aRegion.path, sText: maText.get( aRegion.path )
    })),
    aFiles: {
      aConfig: { vsDirRead: [ "src" ], vaSuite: [] },
      fvsPathFile: () => [
        ...vaRegion.map(( aRegion ) => aRegion.path), "src/settings.json"
      ]
    }
  };
  return { aModel, vaRegion };
};

// @proves s-6qboe1
// @proves s-5rqkvi
// @proves s-rtzxif
// @proves s-mivaqb
// @proves s-t28pi4
/* {#ut-sq7csn} */ test( "dependency graph separates resolved edges from unknown targets", () => {
  const { aModel } = fDependencyGraph();
  const aResult = faDependenciesByFile( aModel );

  assert.deepStrictEqual( aResult.vaDependency.map(( aEdge ) => ({
    path: aEdge.path, target_path: aEdge.target_path
  })), [{ path: "src/group-1.js", target_path: "src/group-2.js" }]);
  assert.ok( aResult.vaUnexamined.some(( aItem ) => (
    aItem.sSpecifier === "./missing.js"
      && aItem.sReason.includes( "does not resolve to a project file" )
  )));
  assert.ok( aResult.vaUnexamined.some(( aItem ) => (
    aItem.sSpecifier === "../../outside.js"
      && aItem.sReason.includes( "resolves outside the project" )
  )));
  assert.ok( aResult.vaUnexamined.some(( aItem ) => (
    aItem.sSpecifier === "<computed>"
      || /computed/.test( aItem.sReason )
  )));
  assert.ok( aResult.vaUnexamined.some(( aItem ) => (
    aItem.sSpecifier === "./settings.json"
      && aItem.sReason.includes( "no Concord code reader" )
  )));
  assert.ok( aResult.vaDependency.every(( aItem ) => (
    aItem.target_path !== "src/settings.json"
  )));
});

// @proves s-a9m6k3
// @proves s-t28pi4
/* {#ut-zp7w2c} */ test( "external packages and runtime built-ins are reported separately", () => {
  const aResult = faDependenciesByFile({
    aLines: { vaImplements: [{
      sPath: "src/service.js", sReason: null, sId: "s-a9m6k3"
    }]},
    vaCode: [{
      sPath: "src/service.js",
      sText: 'import fs from "node:fs";\nimport client from "vendor-sdk";\n'
    }],
    aFiles: { aConfig: { vsDirRead: [], vaSuite: [] }, fvsPathFile: () => [] }
  });
  assert.deepStrictEqual( aResult.vaExternal.map(( aItem ) => aItem.sExternalKind ),
    [ "runtime built-in", "external package" ]);
  assert.deepStrictEqual( aResult.vaDependency, [] );
  assert.deepStrictEqual( aResult.vaUnexamined, [] );
});

// @proves s-v7qc2x
/* {#ut-4lmn6z} */ test( "dependency analysis skips non-code artifacts but retains unsupported source files", () => {
  const vaPath = [ "AGENTS.md", "package.json", "deploy.yml", "site/CNAME",
    "src/legacy.php" ];
  const aResult = faDependenciesByFile({
    aLines: { vaImplements: vaPath.map(( sPath ) => ({
      sPath, sReason: null, sId: "s-v7qc2x"
    }))},
    vaCode: vaPath.map(( sPath ) => ({ sPath, sText: "contents\n" })),
    aFiles: { aConfig: { vsDirRead: [], vaSuite: [] }, fvsPathFile: () => [] }
  });
  assert.deepStrictEqual( aResult.vaUnexamined.map(( aItem ) => aItem.path ),
    [ "src/legacy.php" ]);
  assert.deepStrictEqual( aResult.vaDependency, [] );
});
