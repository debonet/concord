"use strict";

const assert = require( "assert" );
const { faFilePurityRecommendations } = require( "../scripts/modularization.js" );

// @proves s-iy4xht
// @proves s-6px9ja
// @proves s-4mr6tc
// @proves s-t1x8ia
// @proves s-f71p33
// @proves s-bhsava
// @proves s-q4dezf
/* {#ut-w7g8pm} */ test( "file-purity grouping reports only assigned modules and cross-module units", () => {
  const vaModule = [
    { id: "module-a", name: "Alpha", specification_ids: [ "s-a" ] },
    { id: "module-b", name: "Beta", specification_ids: [ "s-b" ] },
    { id: "module-c", name: "Gamma", specification_ids: [ "s-invalid" ] }
  ];
  const aModel = {
    vaMarker: [
      { sType: "s", sId: "s-a", sPath: "specs/mixed.md", bMalformed: false },
      { sType: "s", sId: "s-b", sPath: "specs/mixed.md", bMalformed: false },
      { sType: "s", sId: "s-unassigned", sPath: "specs/mixed.md", bMalformed: false },
      { sType: "s", sId: "s-invalid", sPath: "specs/mixed.md", bMalformed: true }
    ],
    vaTestParsed: [{
      sPath: "test/mixed.test.js",
      vaCall: [
        { sKind: "test", sUnitId: "ut-a1a1a1", vaStmt: [{ sId: "s-a" }] },
        { sKind: "test", sUnitId: "ut-b2b2b2", vaStmt: [{ sId: "s-b" }] },
        { sKind: "test", sUnitId: "ut-d4d4d4",
          vaStmt: [{ sId: "s-a" }, { sId: "s-b" }] },
        { sKind: "test", sUnitId: "it-c3c3c3",
          vaStmt: [{ sId: "s-a" }, { sId: "s-b" }] },
        { sKind: "other", sUnitId: "ut-d4d4d4", vaStmt: [{ sId: "s-a" }] }
      ]
    }]
  };

  const vaRecommendation = faFilePurityRecommendations( aModel, vaModule );
  const aSpecRec = vaRecommendation.find(( aRec ) => (
    aRec.kind === "specification-file-split"
  ));
  assert.ok( aSpecRec );
  assert.deepStrictEqual( aSpecRec.affected_paths, [ "specs/mixed.md" ] );
  assert.deepStrictEqual( aSpecRec.module_groups.map(( aGroup ) => (
    [ aGroup.module_id, aGroup.source_statement_ids ]
  )), [
    [ "module-a", [ "s-a" ] ],
    [ "module-b", [ "s-b" ] ],
    [ "unassigned", [ "s-unassigned" ] ]
  ]);

  const aTestRec = vaRecommendation.find(( aRec ) => (
    aRec.kind === "test-file-split"
  ));
  assert.ok( aTestRec );
  assert.deepStrictEqual( aTestRec.module_groups.map(( aGroup ) => (
    [ aGroup.module_id, aGroup.test_unit_ids, aGroup.cross_module_test_unit_ids ]
  )), [
    [ "module-a", [ "#ut-a1a1a1", "#ut-d4d4d4" ], [ "#ut-d4d4d4" ] ],
    [ "module-b", [ "#ut-b2b2b2", "#ut-d4d4d4" ], [ "#ut-d4d4d4" ] ],
    [ "unassigned", [ "#it-c3c3c3" ], [ "#it-c3c3c3" ] ]
  ]);
  assert.deepStrictEqual(
    aTestRec.module_groups[ 2 ].specification_ids, [ "s-a", "s-b" ]
  );

  const aMixedModuleIntegration = faFilePurityRecommendations({
    vaMarker: aModel.vaMarker,
    vaTestParsed: [{ sPath: "test/mixed-integration.test.js", vaCall: [
      { sKind: "test", sUnitId: "ut-a1a1a1", vaStmt: [{ sId: "s-a" }] },
      { sKind: "test", sUnitId: "it-c3c3c3",
        vaStmt: [{ sId: "s-a" }, { sId: "s-b" }] }
    ]}]
  }, vaModule );
  const aMixedRec = aMixedModuleIntegration.find(( aRec ) => (
    aRec.kind === "test-file-split"
  ));
  assert.ok( aMixedRec );
  assert.deepStrictEqual( aMixedRec.module_groups.map(( aGroup ) => (
    [ aGroup.module_id, aGroup.test_unit_ids ]
  )), [
    [ "module-a", [ "#ut-a1a1a1" ] ],
    [ "unassigned", [ "#it-c3c3c3" ] ]
  ]);

  const aIntegrationOnly = faFilePurityRecommendations({
    vaMarker: aModel.vaMarker,
    vaTestParsed: [{ sPath: "test/integration.test.js", vaCall: [{
      sKind: "test", sUnitId: "it-c3c3c3",
      vaStmt: [{ sId: "s-a" }, { sId: "s-b" }]
    }]}]
  }, vaModule );
  assert.strictEqual( aIntegrationOnly.some(( aRec ) => (
    aRec.kind === "test-file-split"
  )), false );

  const aSingleModule = faFilePurityRecommendations({
    vaMarker: [ aModel.vaMarker[ 0 ], aModel.vaMarker[ 2 ] ],
    vaTestParsed: [{ sPath: "test/single.test.js", vaCall: [
      { sKind: "test", sUnitId: "ut-e5e5e5", vaStmt: [
        { sId: "s-a" }, { sId: "s-unassigned" }
      ] }
    ] }]
  }, vaModule );
  assert.deepStrictEqual( aSingleModule, [] );
});
