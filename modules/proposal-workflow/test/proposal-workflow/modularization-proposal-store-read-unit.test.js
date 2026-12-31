"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faProposalValidation } = require( "../../scripts/modularization-proposal-validation.js" );
const { faProposalContext } = require( "../../scripts/modularization-proposal-context.js" );
const { fzStoreProposal, faReadProposals } = require(
  "../../scripts/modularization-proposal-store.js"
);

const fModel = () => {
  const sPath = "src/one.js";
  const sTestPath = "test/one.test.js";
  const aRef = { sPath, sPathCode: null, sReason: null, sId: "s-one",
    sImplementationId: "00000001", nSourceStartLine: 1, nSourceEndLine: 2,
    bFileWide: false };
  const aTest = { sKind: "test", sName: "one", sUnitId: "ut-000001",
    sTestKind: "unit", sPath: sTestPath, nFirstLine: 1, nLastLine: 3,
    vaStmtLinked: [{ sType: "s", sId: "s-one" }] };
  return {
    vaMarker: [{ sType: "s", sId: "s-one", sPath: "spec/one.md",
      sText: "One obligation.", bMalformed: false, bPlaceholder: false }],
    aRootRefs: { vaList: [] },
    aLines: { vaImplements: [ aRef ], vaTestedBy: [{ ...aRef,
      sTestUnitId: "ut-000001", sTestPath, sSourcePath: sPath }] },
    vaCallTest: [ aTest ],
    vaCode: [{ sPath, sText: "export const one = true;\n" }],
    vaSpecParsed: [{ sPath: "spec/one.md", sText: "{#s-one} One obligation.\n" }],
    vaTestParsed: [{ sPath: sTestPath, sText: "test body\n" }]
  };
};

// @proves s-743ad6
// @proves s-d2m6v8
/* {#ut-9z4h8m} */ test( "reads a stored proposal with pending remediation into the current review queue", () => {
  const sTmp = path.join( require("path").resolve(__dirname, "../../../test"), "../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-read-" ));
  try {
    const aModel = fModel();
    const aProposal = {
      schema_version: 3,
      project_fingerprint: faProposalContext( aModel ).aContext.project_fingerprint,
      scope: null,
      modules: [{ id: "module-1111111111111111", name: "One Module",
        parent_directory: "modules",
        purpose: "Owns one obligation.", specification_ids: [ "s-one" ],
        implementation_ids: [ "#im-00000001" ], implementation_files: [ "src/one.js" ],
        unit_test_ids: [ "#ut-000001" ], unit_test_files: [ "test/one.test.js" ],
        dependencies: [] }],
      integration_test_ids: [], unclassified_test_ids: [],
      unexamined_dependencies: [], reviewed_external_dependencies: [],
      remediation_tasks: [{ id: "task-pending", kind: "manual-follow-up",
        artifact_ids: [ "#ut-000001" ], description: "Keep this follow-up open.",
        intended_result: "The remaining refactoring is completed." }],
      cycle_resolution_plans: []
    };
    const aValidation = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aValidation.bValid, true, JSON.stringify( aValidation.vaIssue ));
    fzStoreProposal( sRoot, aValidation );
    const aRead = faReadProposals( sRoot, aModel );
    assert.strictEqual( aRead.sProblem, null );
    assert.strictEqual( aRead.vaStale.length, 0 );
    assert.strictEqual( aRead.vaCurrent.length, 1 );
    assert.strictEqual( JSON.stringify( aRead.vaCurrent[ 0 ].proposal.remediation_tasks ),
      JSON.stringify( aProposal.remediation_tasks ));

    const sCorrupt = path.join( sRoot, ".concord/modularization-proposals/zz-corrupt.json" );
    fs.writeFileSync( sCorrupt, "{" );
    const aCorruptRead = faReadProposals( sRoot, aModel );
    assert.match( aCorruptRead.sProblem, /zz-corrupt\.json/ );

    fs.rmSync( sCorrupt );
    fs.writeFileSync( path.join( sRoot, ".concord/modularization-proposals/zz-stale.json" ),
      JSON.stringify({ ...JSON.parse( fs.readFileSync(
        path.join( sRoot, ".concord/modularization-proposals/" + aRead.vaCurrent[ 0 ].id + ".json" ),
        "utf8" )), recommendation_id: "mod-stale" }) );
    const aStaleRead = faReadProposals( sRoot, aModel );
    assert.strictEqual( aStaleRead.vaStale.length, 1 );
    assert.strictEqual( aStaleRead.vaStale[ 0 ].recommendation_id, "mod-stale" );

    const aAbsentRead = faReadProposals( path.join( sRoot, "absent" ), aModel );
    assert.deepStrictEqual( aAbsentRead, {
      vaCurrent: [], vaStale: [], sProblem: null
    });

  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
