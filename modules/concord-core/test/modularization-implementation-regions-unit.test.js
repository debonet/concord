"use strict";

const assert = require( "assert" );
const { faImplementationRegions } = require( "../scripts/modularization-regions.js" );

// @proves s-zxb5ug
// @proves s-kzu5e6
// @proves s-jfjxwk
// @proves s-2j5nzc
/* {#ut-eaed6y} */ test( "implementation regions group one source span and keep unit and integration evidence distinct", () => {
  const aModel = {
    aLines: {
      vaImplements: [
        { sPath: "src/modularization.js", sReason: null, sId: "s-alpha",
          nSourceStartLine: 10, nSourceEndLine: 20, sImplementationId: "89abcdef" },
        { sPath: "src/modularization.js", sReason: null, sId: "s-beta",
          nSourceStartLine: 10, nSourceEndLine: 20, sImplementationId: "89abcdef" },
        { sPath: "src/modularization.js", sReason: null, sId: "s-gamma",
          nSourceStartLine: 30, nSourceEndLine: 40, sImplementationId: "01234567" }
      ],
      vaTestedBy: [
        { sPath: "src/modularization.js", sReason: null, sTestUnitId: "ut-unit01",
          sTestKind: "unit", nSourceStartLine: 10, nSourceEndLine: 20,
          sTestPath: "test/modularization-unit.test.js" },
        { sPath: "src/modularization.js", sReason: null, sTestUnitId: "it-int001",
          sTestKind: "integration", nSourceStartLine: 10, nSourceEndLine: 20,
          sTestPath: "test/modularization-integration.test.js" },
        { sPath: "src/modularization.js", sReason: null, sTestUnitId: "t-old001",
          sTestKind: "unclassified", nSourceStartLine: 10, nSourceEndLine: 20,
          sTestPath: "test/legacy.test.js" },
        { sPath: "src/modularization.js", sReason: null, sTestUnitId: "ut-outside",
          sTestKind: "unit", nSourceStartLine: 50, nSourceEndLine: 55,
          sTestPath: "test/outside.test.js" }
      ]
    }
  };

  const vaBefore = faImplementationRegions( aModel );
  assert.strictEqual( vaBefore.length, 2,
    "references with one path and owned span combine into one region" );
  assert.deepStrictEqual( vaBefore[ 0 ], {
    path: "src/modularization.js", start_line: 10, end_line: 20,
    implementation_id: "#im-89abcdef",
    specification_ids: [ "s-alpha", "s-beta" ],
    test_unit_ids: [ "#ut-unit01" ],
    integration_test_unit_ids: [ "#it-int001" ],
    integration_test_unit_keys: [ "it-int001" ],
    test_paths: [
      "test/legacy.test.js",
      "test/modularization-integration.test.js",
      "test/modularization-unit.test.js"
    ]
  });
  assert.deepStrictEqual( vaBefore[ 1 ], {
    path: "src/modularization.js", start_line: 30, end_line: 40,
    implementation_id: "#im-01234567", specification_ids: [ "s-gamma" ],
    test_unit_ids: [], integration_test_unit_ids: [],
    integration_test_unit_keys: [], test_paths: []
  });

  const aMovedModel = structuredClone( aModel );
  aMovedModel.aLines.vaImplements.slice( 0, 2 ).forEach(( aRef ) => {
    aRef.sPath = "src/moved.js";
    aRef.nSourceStartLine += 100;
    aRef.nSourceEndLine += 100;
  });
  aMovedModel.aLines.vaTestedBy.slice( 0, 3 ).forEach(( aRef ) => {
    aRef.sPath = "src/moved.js";
    aRef.nSourceStartLine += 100;
    aRef.nSourceEndLine += 100;
  });
  const aMovedRegion = faImplementationRegions( aMovedModel )[ 0 ];
  assert.strictEqual( aMovedRegion.implementation_id, vaBefore[ 0 ].implementation_id );
  assert.strictEqual( aMovedRegion.path, "src/moved.js" );
  assert.deepStrictEqual( aMovedRegion.specification_ids, vaBefore[ 0 ].specification_ids );
});
