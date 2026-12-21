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

// @proves s-wxvbg6
// @proves s-86489f
// @proves s-hy74j6
// @proves s-f3m8q2
/* {#ut-prv002} */ test( "proposal preview identifies affected sources and manual split work", () => {
  const [ aChange ] = faProposedChanges([
    { id: "proposal-split", kind: "model-proposal", proposal_completeness: "partial",
      evidence_fingerprint: "evidence-fingerprint", project_fingerprint: "project-fingerprint",
      affected_paths: [ "src/affected.js", "src/both.js" ], proposal: {
        modules: [{ id: "module-result", name: "Result", purpose: "Owns a split.",
          specification_ids: [ "s-result" ],
          implementation_ids: [ "im-result", "im-id-only", "im-both" ],
          unit_test_ids: [ "ut-result" ], implementation_files: [ "src/result.js" ],
          unit_test_files: [ "test/shared.test.js" ] }],
        file_split_plan: [{ source_path: "src/affected.js", artifact_groups: [
          { application: "manual", module_id: "module-result",
            artifact_ids: [ "#im-result", "#ut-result" ], target_path: "src/result.js" },
          { application: "automatic", module_id: "module-result", artifact_ids: [ "#s-result" ] }
        ] }],
        remediation_tasks: [ "move the shared source" ],
        unexamined_dependencies: [ "external-package" ]
      }
    },
    { id: "unrelated", kind: "other" }
  ], [
    { id: "module-path", name: "Path", color: "red", files: [ "src/affected.js" ],
      implementation_groups: [] },
    { id: "module-id", name: "Identity", color: "blue", files: [ "src/identity.js" ],
      implementation_groups: [{ implementation_id: "im-id-only" }] },
    { id: "module-both", name: "Both", color: "green", files: [ "src/both.js" ],
      implementation_groups: [{ implementation_id: "im-both" }] },
    { id: "module-output", name: "Output", color: "black", files: [ "src/result.js" ],
      implementation_groups: [] }
  ]);

  expect( aChange.id ).toBe( "proposal-split" );
  expect( aChange.source_module_ids ).toEqual([
    "module-path", "module-id", "module-both"
  ]);
  expect( aChange.source_colors ).toEqual([
    { id: "module-path", color: "red" },
    { id: "module-id", color: "blue" },
    { id: "module-both", color: "green" }
  ]);
  expect( aChange.affected_modules ).toEqual([
    { id: "module-path", name: "Path", role: "source" },
    { id: "module-id", name: "Identity", role: "source" },
    { id: "module-both", name: "Both", role: "source" },
    { id: "module-result", name: "Result", role: "proposed" }
  ]);
  expect( aChange.manual_split_requirements ).toEqual([{
    source_path: "src/affected.js", module_id: "module-result",
    artifact_ids: [ "#im-result", "#ut-result" ], target_path: "src/result.js"
  }]);
  expect( aChange.evidence_summary ).toEqual(expect.objectContaining({
    project_fingerprint: "project-fingerprint",
    evidence_fingerprint: "evidence-fingerprint",
    affected_paths: [ "src/affected.js", "src/both.js" ], specification_ids: [ "s-result" ],
    implementation_ids: [ "im-both", "im-id-only", "im-result" ], unit_test_ids: [ "ut-result" ],
    unexamined_dependency_count: 1
  }));
  expect( aChange.remediation_tasks ).toEqual([ "move the shared source" ]);
});
