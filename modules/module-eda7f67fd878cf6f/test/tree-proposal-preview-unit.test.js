"use strict";

const assert = require( "assert" );
const { faProposedChanges } = require( "../scripts/tree-proposal-preview.js" );

// @proves s-wxvbg6
// @proves s-86489f
// @proves s-hy74j6
/* {#ut-tpv001} */ test( "proposal preview exposes current module proposals and remediation", () => {
  const [ aChange ] = faProposedChanges([
    { id: "proposal-1", kind: "model-proposal", disposition: "open",
      proposal_completeness: "complete", proposal: {
        modules: [{ id: "module-1", name: "Reader", purpose: "Read a file.",
          specification_ids: [ "s-one" ], implementation_ids: [ "im-one" ],
          unit_test_ids: [ "ut-one" ], dependencies: [ "module-dependency" ],
          implementation_files: [ "modules/reader/src/read.js" ],
          unit_test_files: [ "modules/reader/test/read.test.js" ] }],
        integration_test_ids: [ "it-one" ], remediation_tasks: [ "split shared file" ],
        unexamined_dependencies: [], file_split_plan: []
      }
    }
  ]);

  assert.strictEqual( aChange.id, "proposal-1" );
  assert.strictEqual( aChange.proposal_completeness, "complete" );
  assert.deepStrictEqual( aChange.remediation_tasks, [ "split shared file" ] );
  assert.deepStrictEqual( aChange.affected_specification_ids, [ "s-one" ] );
  assert.deepStrictEqual( aChange.evidence_summary.integration_test_ids, [ "it-one" ] );
  expect( aChange.result_modules[ 0 ]).toEqual(expect.objectContaining({
    module_id: "module-1", module_name: "Reader", purpose: "Read a file.",
    specification_ids: [ "s-one" ], implementation_group_ids: [ "im-one" ],
    implementation_files: [ "modules/reader/src/read.js" ],
    test_unit_ids: [ "ut-one" ], unit_test_files: [ "modules/reader/test/read.test.js" ],
    dependencies: [ "module-dependency" ]
  }));
});
