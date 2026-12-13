"use strict";

// @implements s-wtdlie
// #im-0a1e8527
// @tested-by #ut-925aoc
const faCandidateForOutput = ( aCandidate ) => {
  if( aCandidate === null || aCandidate.kind !== "specification-split" ){
    return aCandidate;
  }
  const vaPartition = aCandidate.split_analysis?.independent_file_partitions || [];
  const fCountExamples = ( vaItems, nLimit = 8 ) => ({
    count: vaItems.length,
    examples: vaItems.slice( 0, nLimit )
  });
  return {
    id: aCandidate.id,
    kind: aCandidate.kind,
    candidate_statements: aCandidate.candidate_statements,
    split_analysis: {
      premise: aCandidate.split_analysis?.premise,
      proposal_template: "If this statement combines distinct obligations X and Y, replace it with separate statements for X and Y; then the files in partition 1 could become independent from the files in partition 2, subject to dependency review.",
      independent_file_partitions: vaPartition.map(( aPart ) => ({
        code_files: fCountExamples( aPart.code_files ),
        implementation_group_count: aPart.implementation_group_count,
        specification_count: aPart.existing_specification_ids.length,
        cohesive_components: aPart.cohesive_components.map(( aBlock ) => ({
          specification_ids: aBlock.specification_ids,
          implementation_group_count: aBlock.implementation_group_count,
          code_files: fCountExamples( aBlock.code_files )
        }))
      }))
    },
    detected_dependency_edges: fCountExamples( aCandidate.dependency_edges || [] ),
    unexamined_dependencies: fCountExamples( aCandidate.unexamined_dependencies || [] ),
    shared_test_unit_ids: aCandidate.shared_test_unit_ids || [],
    test_unit_overlap: aCandidate.test_unit_overlap || [],
    independence_score: aCandidate.independence_score
  };
};

module.exports = { faCandidateForOutput };
