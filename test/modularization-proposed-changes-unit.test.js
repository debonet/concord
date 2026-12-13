"use strict";

const assert = require( "assert" );
const { faProposedChanges } = require( "../scripts/modularization.js" );

// @proves s-4ysfoc
// @proves s-ul56pn
/* {#ut-6q3m2a} */ test( "file-split proposals preserve module partitions", () => {
  const vaModule = [
    { id: "module-alpha", name: "Alpha", color: "#aabbcc",
      files: [ "specs/mixed.md" ], specification_ids: [ "s-a" ],
      implementation_groups: [] },
    { id: "module-beta", name: "Beta", color: "#112233",
      files: [ "specs/mixed.md" ], specification_ids: [ "s-b" ],
      implementation_groups: [] }
  ];
  const aRecommendation = {
    id: "mod-aaaaaaaaaaaaaaaa", kind: "specification-file-split",
    affected_paths: [ "specs/mixed.md" ], evidence_fingerprint: "a".repeat( 64 ),
    module_groups: [
      { path: "specs/mixed.md", module_id: "module-alpha", module_name: "Alpha",
        specification_ids: [ "s-a" ], source_statement_ids: [ "s-a" ],
        test_unit_ids: [] },
      { path: "specs/mixed.md", module_id: "module-beta", module_name: "Beta",
        specification_ids: [ "s-b" ], source_statement_ids: [ "s-b" ],
        test_unit_ids: [] },
      { path: "specs/mixed.md", module_id: "unassigned", module_name: "unassigned",
        specification_ids: [], source_statement_ids: [ "s-unassigned" ],
        test_unit_ids: [] }
    ]
  };

  const aProposal = faProposedChanges([ aRecommendation ], vaModule )[ 0 ];
  assert.strictEqual( aProposal.kind, "file-split" );
  assert.strictEqual( aProposal.recommendation_kind, "specification-file-split" );
  assert.deepStrictEqual( aProposal.source_module_ids, [ "module-alpha", "module-beta" ]);
  assert.deepStrictEqual( aProposal.affected_paths, [ "specs/mixed.md" ]);
  assert.deepStrictEqual( aProposal.result_modules.map(( aResult ) => ({
    module_id: aResult.module_id,
    module_name: aResult.module_name,
    color: aResult.color,
    files: aResult.files,
    specification_ids: aResult.specification_ids,
    source_statement_ids: aResult.source_statement_ids
  })), [
    { module_id: "module-alpha", module_name: "Alpha", color: "#aabbcc",
      files: [ "specs/mixed.md" ], specification_ids: [ "s-a" ],
      source_statement_ids: [ "s-a" ] },
    { module_id: "module-beta", module_name: "Beta", color: "#112233",
      files: [ "specs/mixed.md" ], specification_ids: [ "s-b" ],
      source_statement_ids: [ "s-b" ] },
    { module_id: "unassigned", module_name: "unassigned", color: "#64748b",
      files: [ "specs/mixed.md" ], specification_ids: [],
      source_statement_ids: [ "s-unassigned" ] }
  ]);
  assert.deepStrictEqual( aProposal.affected_specification_ids,
    [ "s-a", "s-b", "s-unassigned" ]);
  assert.strictEqual( aProposal.evidence, aRecommendation );
});
