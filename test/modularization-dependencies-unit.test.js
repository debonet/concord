"use strict";

const assert = require( "assert" );
const { faSpecBridgeRecommendations } = require(
  "../scripts/modularization.js"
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
// @proves s-t28pi4
// @proves s-rtzxif
// @proves s-mivaqb
/* {#ut-sq7csn} */ test( "dependency graph separates resolved edges from unknown targets", () => {
  const { aModel, vaRegion } = fDependencyGraph();
  const vaRecommendation = faSpecBridgeRecommendations( aModel, vaRegion );
  assert.strictEqual( vaRecommendation.length, 1 );
  const aRecommendation = vaRecommendation[ 0 ];

  assert.deepStrictEqual( aRecommendation.dependency_edges.map(( aEdge ) => ({
    path: aEdge.path, target_path: aEdge.target_path
  })), [{ path: "src/group-1.js", target_path: "src/group-2.js" }]);
  assert.ok( aRecommendation.unexamined_dependencies.some(( aItem ) => (
    aItem.sSpecifier === "./missing.js"
      && aItem.sReason.includes( "does not resolve to a project file" )
  )));
  assert.ok( aRecommendation.unexamined_dependencies.some(( aItem ) => (
    aItem.sSpecifier === "../../outside.js"
      && aItem.sReason.includes( "resolves outside the project" )
  )));
  assert.ok( aRecommendation.unexamined_dependencies.some(( aItem ) => (
    aItem.sSpecifier === "<computed>"
      || /computed/.test( aItem.sReason )
  )));
  assert.ok( aRecommendation.unexamined_dependencies.some(( aItem ) => (
    aItem.sSpecifier === "./settings.json"
      && aItem.sReason.includes( "no Concord code reader" )
  )));
  assert.ok( aRecommendation.dependency_edges.every(( aItem ) => (
    aItem.target_path !== "src/settings.json"
  )));
});
