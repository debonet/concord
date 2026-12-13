"use strict";

const assert = require( "assert" );
const { faSpecBridgeRecommendations } = require( "../scripts/modularization.js" );

const fGraph = ( vaSpecIdsByGroup, aOptions = {}) => {
  const vsSpecId = Array.from( new Set( vaSpecIdsByGroup.flat()));
  const vaRegion = vaSpecIdsByGroup.map(( vsSpecification, nGroup ) => {
    const sPath = `src/group-${nGroup + 1}.js`;
    return {
      path: sPath,
      start_line: 2,
      end_line: 4,
      implementation_id: `#im-${String( nGroup + 1 ).padStart( 8, "0" )}`,
      specification_ids: vsSpecification,
      test_unit_ids: aOptions.vaUnitByGroup?.[ nGroup ] || [],
      integration_test_unit_ids: aOptions.vaIntegrationByGroup?.[ nGroup ] || [],
      test_paths: []
    };
  });
  const aModel = {
    vaMarker: vsSpecId.map(( sId ) => ({
      sType: "s", sId,
      sPath: `specs/${sId}.md`,
      sText: `Contract for ${sId}.`,
      bMalformed: false
    })),
    aRootRefs: { vaList: vsSpecId.map(( sId ) => ({
      aMarker: { sId },
      sReason: null,
      vaRef: [{
        aTarget: { sId: `m-${sId}`, sType: "m" }, sReason: null
      }]
    }))},
    vaCode: vaRegion.map(( aRegion ) => ({
      sPath: aRegion.path,
      sText: "export const behavior = true;\n"
    }))
  };
  if( aOptions.maSourceText ){
    aModel.vaCode.forEach(( aFile ) => {
      if( aOptions.maSourceText[ aFile.sPath ] !== undefined ){
        aFile.sText = aOptions.maSourceText[ aFile.sPath ];
      }
    });
  }
  return { aModel, vaRegion };
};

// @proves s-offhau
// @proves s-epkgle
// @proves s-g76xv5
// @proves s-sgkzik
// @proves s-3wn703
// @proves s-f5exyl
// @proves s-d4m6rf
// @proves s-o84hif
// @proves s-j94zc5
// @proves s-yfvxys
// @proves s-p1mm34
// @proves s-7663xs
// @proves s-wjp6f0
// @proves s-wtdlie
// @proves s-9b509d
// @proves s-iagapp
// @proves s-jfjxwk
/* {#ut-iezjvx} */ test( "spec articulation analysis reports cohesive independent partitions and evidence", () => {
  const { aModel, vaRegion } = fGraph([
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ], {
    vaUnitByGroup: [[ "#ut-left" ], [], [], [], [ "#ut-right" ], [], [], []],
    vaIntegrationByGroup: [[ "#it-cross" ], [], [], [], [ "#it-cross" ], [], [], []]
  });
  const vaRecommendation = faSpecBridgeRecommendations( aModel, vaRegion );
  assert.strictEqual( vaRecommendation.length, 1 );
  const aRecommendation = vaRecommendation[ 0 ];
  assert.deepStrictEqual(
    aRecommendation.candidate_statements.map(( aStatement ) => aStatement.id ),
    [ "s-D" ]
  );
  assert.strictEqual( aRecommendation.candidate_statements[ 0 ].text, "Contract for s-D." );
  assert.deepStrictEqual( aRecommendation.candidate_statements[ 0 ].motive_root_ids, [ "m-s-D" ] );
  assert.deepStrictEqual( aRecommendation.partitions.map(( aPart ) => aPart.paths ), [
    [ "src/group-1.js", "src/group-2.js", "src/group-3.js", "src/group-4.js" ],
    [ "src/group-5.js", "src/group-6.js", "src/group-7.js", "src/group-8.js" ]
  ]);
  assert.deepStrictEqual( aRecommendation.partitions.map(( aPart ) => aPart.specification_ids ), [
    [ "s-A", "s-B", "s-C" ], [ "s-E", "s-F", "s-G" ]
  ]);
  assert.ok( aRecommendation.partitions.every(( aPart ) => (
    aPart.cohesive_components.some(( aBlock ) => (
      aBlock.specification_ids.length >= 2
        && aBlock.implementation_group_count >= 2
        && aBlock.code_files.length > 0
    ))
  )));
  assert.deepStrictEqual( aRecommendation.shared_test_unit_ids, [] );
  assert.deepStrictEqual( aRecommendation.shared_integration_test_unit_ids, [ "#it-cross" ] );
  assert.deepStrictEqual( aRecommendation.affected_paths, [
    "specs/s-D.md", "src/group-1.js", "src/group-2.js", "src/group-3.js",
    "src/group-4.js", "src/group-5.js", "src/group-6.js", "src/group-7.js",
    "src/group-8.js"
  ]);

  const aChain = fGraph([
    [ "s-A", "s-B" ], [ "s-B", "s-C" ], [ "s-C", "s-D" ], [ "s-D", "s-E" ]
  ]);
  assert.deepStrictEqual(
    faSpecBridgeRecommendations( aChain.aModel, aChain.vaRegion ), [],
    "bridge-only chains do not produce cohesive split recommendations"
  );

  const aDependency = fGraph([
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ], { maSourceText: {
    "src/group-4.js": 'import "./group-5.js";\n'
  }});
  assert.deepStrictEqual(
    faSpecBridgeRecommendations( aDependency.aModel, aDependency.vaRegion ), [],
    "a direct local code dependency is an alternate graph path"
  );

  const aUnexamined = fGraph([
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ], { maSourceText: {
    "src/group-4.js": 'import "./missing.js";\n'
  }});
  const vaUnexamined = faSpecBridgeRecommendations( aUnexamined.aModel, aUnexamined.vaRegion );
  assert.strictEqual( vaUnexamined.length, 1 );
  assert.ok( vaUnexamined[ 0 ].unexamined_dependencies.some(( aEdge ) => (
    aEdge.path === "src/group-4.js" && /does not resolve/.test( aEdge.sReason )
  )));

  const aNonSource = fGraph([
    [ "s-A", "s-B" ], [ "s-A", "s-B", "s-C" ], [ "s-B", "s-C" ],
    [ "s-A", "s-C", "s-D" ], [ "s-D", "s-E", "s-F" ],
    [ "s-E", "s-F", "s-G" ], [ "s-E", "s-G" ], [ "s-F", "s-G" ]
  ]);
  aNonSource.vaRegion.push({
    path: "roles/reviewer.md", start_line: 1, end_line: 2,
    implementation_id: "#im-99999999", specification_ids: [ "s-D" ],
    test_unit_ids: [], integration_test_unit_ids: [], test_paths: []
  });
  aNonSource.aModel.vaCode.push({
    sPath: "roles/reviewer.md", sText: "Human guidance, not source code.\n"
  });
  const vaSourceOnly = faSpecBridgeRecommendations( aNonSource.aModel, aNonSource.vaRegion );
  assert.strictEqual( vaSourceOnly.length, 1 );
  assert.ok( !vaSourceOnly[ 0 ].affected_paths.includes( "roles/reviewer.md" ));
});
