"use strict";

const { fsHash, fss, fsModuleColor } = require(
  "../../module-df1928771e9f36ba/scripts/modularization-common.js"
);

// @implements s-wxvbg6
// @implements s-86489f
// @implements s-hy74j6
// @implements s-f3m8q2
// @tested-by #ut-tpv001
// @tested-by #ut-prv002
// #im-5b5764b8
const faProposedChanges = ( vaProposal, vaCurrentModules = []) => (
  vaProposal.filter(( aProposal ) => aProposal.kind === "model-proposal")
    .map(( aProposal ) => {
      const vsUsedColor = vaCurrentModules.map(( aModule ) => aModule.color );
      const vaResult = ( aProposal.proposal?.modules || []).map(( aModule, n ) => ({
        id: "proposed-" + fsHash({ recommendation_id: aProposal.id,
          module_id: aModule.id, n }).slice( 0, 16 ),
        module_id: aModule.id,
        module_name: aModule.name,
        purpose: aModule.purpose,
        files: fss(( aModule.implementation_files || [])
          .concat( aModule.unit_test_files || [])),
        specification_ids: fss( aModule.specification_ids || []),
        implementation_group_ids: fss( aModule.implementation_ids || []),
        implementation_files: fss( aModule.implementation_files || []),
        test_unit_ids: fss( aModule.unit_test_ids || []),
        unit_test_files: fss( aModule.unit_test_files || []),
        dependencies: fss( aModule.dependencies || []),
        cross_module_test_unit_ids: [],
        source_statement_ids: [],
        color: fsModuleColor( aModule.id, vsUsedColor )
      }));
      const vsAffectedPath = new Set( aProposal.affected_paths || []);
      const vsAffectedImplementation = new Set( vaResult.flatMap(( aModule ) => (
        aModule.implementation_group_ids
      )));
      const vaAffectedModules = vaCurrentModules.filter(( aModule ) => (
        ( aModule.files || []).some(( sPath ) => vsAffectedPath.has( sPath ) )
        || ( aModule.implementation_groups || []).some(( aGroup ) => (
          vsAffectedImplementation.has( aGroup.implementation_id )
        ))
      )).map(( aModule ) => ({ id: aModule.id, name: aModule.name, role: "source" }));
      return {
        id: aProposal.id,
        kind: "split",
        recommendation_kind: "model-proposal",
        validation_status: "valid",
        proposal_id: aProposal.id,
        proposal_completeness: aProposal.proposal_completeness,
        disposition: aProposal.disposition || "open",
        source_module_ids: vaAffectedModules.map(( aModule ) => aModule.id ),
        source_colors: vaCurrentModules.filter(( aModule ) => (
          vaAffectedModules.some(( aAffected ) => aAffected.id === aModule.id )
        )).map(( aModule ) => ({ id: aModule.id, color: aModule.color })),
        affected_modules: [ ...vaAffectedModules,
          ...vaResult.map(( aModule ) => ({ id: aModule.module_id,
            name: aModule.module_name, role: "proposed" })) ],
        evidence_fingerprint: aProposal.evidence_fingerprint,
        evidence: aProposal,
        evidence_summary: {
          project_fingerprint: aProposal.project_fingerprint || null,
          evidence_fingerprint: aProposal.evidence_fingerprint || null,
          affected_paths: aProposal.affected_paths || [],
          specification_ids: fss( vaResult.flatMap(( aModule ) => aModule.specification_ids )),
          implementation_ids: fss( vaResult.flatMap(( aModule ) => aModule.implementation_group_ids )),
          unit_test_ids: fss( vaResult.flatMap(( aModule ) => aModule.test_unit_ids )),
          integration_test_ids: fss( aProposal.proposal.integration_test_ids || []),
          unexamined_dependency_count: ( aProposal.proposal.unexamined_dependencies || []).length
        },
        remediation_tasks: aProposal.proposal.remediation_tasks || [],
        manual_split_requirements: ( aProposal.proposal.file_split_plan || [])
          .flatMap(( aPlan ) => ( aPlan.artifact_groups || [])
            .filter(( aGroup ) => aGroup.application === "manual")
            .map(( aGroup ) => ({ source_path: aPlan.source_path,
              module_id: aGroup.module_id,
              artifact_ids: fss( aGroup.artifact_ids || []),
              target_path: aGroup.target_path }))),
        result_modules: vaResult,
        affected_specification_ids: fss( vaResult.flatMap(( aModule ) => aModule.specification_ids )),
        affected_paths: aProposal.affected_paths || []
      };
    })
);

module.exports = { faProposedChanges };
