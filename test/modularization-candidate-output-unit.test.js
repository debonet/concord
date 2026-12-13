"use strict";

const { faCandidateForOutput } = require( "../scripts/modularize.js" );

// @spec specs/modularization.md
// @proves s-wtdlie
/* {#ut-925aoc} */ test( "candidate output reports file partitions and cohesive components", () => {
  const vaFiles = Array.from({ length: 10 }, ( _, i ) => `src/left-${i}.js` );
  const aCandidate = {
    id: "mod-1234567890abcdef",
    kind: "specification-split",
    candidate_statements: [{ id: "s-bridge", text: "Bridge statement." }],
    split_analysis: {
      premise: "Removing the articulation statement separates these groups.",
      independent_file_partitions: [
        {
          code_files: vaFiles,
          implementation_group_count: 4,
          existing_specification_ids: [ "s-left-a", "s-left-b" ],
          cohesive_components: [{
            specification_ids: [ "s-left-a", "s-left-b" ],
            implementation_group_count: 3,
            code_files: [ "src/left-a.js", "src/left-b.js" ]
          }]
        },
        {
          code_files: [ "src/right.js" ],
          implementation_group_count: 1,
          existing_specification_ids: [ "s-right" ],
          cohesive_components: [{
            specification_ids: [ "s-right" ],
            implementation_group_count: 1,
            code_files: [ "src/right.js" ]
          }]
        }
      ]
    },
    dependency_edges: [{ from: "src/left-a.js", to: "src/left-b.js" }],
    unexamined_dependencies: [{ path: "src/left-a.js", reason: "computed target" }],
    shared_test_unit_ids: [ "ut-left", "ut-right" ],
    test_unit_overlap: [{ unit_id: "it-cross", module_ids: [ "left", "right" ] }]
  };
  const aOutput = JSON.parse(JSON.stringify( faCandidateForOutput( aCandidate )));

  expect( aOutput.split_analysis.independent_file_partitions ).toEqual([
    {
      code_files: { count: 10, examples: vaFiles.slice( 0, 8 ) },
      implementation_group_count: 4,
      specification_count: 2,
      cohesive_components: [{
        specification_ids: [ "s-left-a", "s-left-b" ],
        implementation_group_count: 3,
        code_files: { count: 2, examples: [ "src/left-a.js", "src/left-b.js" ] }
      }]
    },
    {
      code_files: { count: 1, examples: [ "src/right.js" ] },
      implementation_group_count: 1,
      specification_count: 1,
      cohesive_components: [{
        specification_ids: [ "s-right" ],
        implementation_group_count: 1,
        code_files: { count: 1, examples: [ "src/right.js" ] }
      }]
    }
  ]);
  expect( aOutput.detected_dependency_edges ).toEqual({
    count: 1,
    examples: [{ from: "src/left-a.js", to: "src/left-b.js" }]
  });
  expect( aOutput.unexamined_dependencies ).toEqual({
    count: 1,
    examples: [{ path: "src/left-a.js", reason: "computed target" }]
  });
  expect( aOutput.candidate_statements ).toEqual( aCandidate.candidate_statements );
  expect( aOutput.shared_test_unit_ids ).toEqual([ "ut-left", "ut-right" ]);
  expect( aOutput.test_unit_overlap ).toEqual( aCandidate.test_unit_overlap );
  expect( aOutput.independence_score ).toBeUndefined();
  expect( aOutput.groups ).toBeUndefined();
  expect( faCandidateForOutput({ id: "code", kind: "code-split" }).id ).toBe( "code" );
});
