"use strict";

const { fsHash, fss, fsModuleColor, faModules, faDependenciesByFile } =
  require( "./modularization-model.js" );

// @implements s-aby0n5
// @implements s-5x8vfx
// @implements s-4ysfoc
// @implements s-ul56pn
// @implements s-xaljji
// #im-5b5764b8
// @tested-by #it-sjrfrh
// @tested-by #it-0e1f1q
// @tested-by #ut-ysvxbe
// @tested-by #ut-6q3m2a
const faProposedChanges = ( vaRecommendation, vaModule ) => {
  const vaProposal = [];
  vaRecommendation.forEach(( aRec ) => {
    const vsColorUsed = vaModule.map(( aModule ) => aModule.color );
    const bMerge = [ "merge", "module-merge" ].includes( aRec.kind );
    const bFileSplit = [ "specification-file-split", "test-file-split" ]
      .includes( aRec.kind );
    const vaPartition = bMerge
      ? [{
        files: fss(( aRec.groups || []).flatMap(( aGroup ) => (
          aGroup.paths || [ aGroup.path ].filter( Boolean )
        ))),
        specification_ids: fss(( aRec.groups || []).flatMap(( aGroup ) => (
          aGroup.specification_ids || []
        ))),
        implementation_groups: ( aRec.groups || []).flatMap(( aGroup ) => (
          aGroup.implementation_regions || []
        ))
      }]
      : aRec.kind === "specification-split"
      ? ( aRec.split_analysis?.independent_file_partitions || []).map(( aPart ) => ({
        files: aPart.code_files || [],
        specification_ids: aPart.existing_specification_ids || [],
        implementation_groups: aRec.partitions?.find(( aCandidate ) => (
          JSON.stringify( fss( aCandidate.paths || [] ))
            === JSON.stringify( fss( aPart.code_files || [] ))
        ))?.implementation_groups || []
      }))
      : bFileSplit
      ? ( aRec.module_groups || []).map(( aGroup ) => {
        const aModule = vaModule.find(( aCurrent ) => (
          aCurrent.id === aGroup.module_id
        ));
        return {
          files: [ aGroup.path ],
          specification_ids: aGroup.specification_ids || [],
          source_statement_ids: aGroup.source_statement_ids || [],
          test_unit_ids: aGroup.test_unit_ids || [],
          cross_module_test_unit_ids: aGroup.cross_module_test_unit_ids || [],
          implementation_groups: [],
          module_id: aGroup.module_id,
          module_name: aGroup.module_name || aModule?.name || aGroup.module_id,
          color: aModule?.color || "#64748b"
        };
      })
      : ( aRec.groups || []).map(( aGroup ) => ({
        files: aGroup.paths || [ aGroup.path ].filter( Boolean ),
        specification_ids: aGroup.specification_ids || [],
        implementation_groups: aGroup.implementation_regions || []
      }));
    const vsAffected = fss( vaPartition.flatMap(( aPart ) => aPart.files ));
    const vsSourceModule = bFileSplit
      ? fss( vaPartition.map(( aPart ) => aPart.module_id )
        .filter(( sId ) => vaModule.some(( aModule ) => aModule.id === sId )))
      : vaModule.filter(( aModule ) => (
        aModule.files.some(( sPath ) => vsAffected.includes( sPath ))
      )).map(( aModule ) => aModule.id );
    const vaResult = vaPartition.map(( aPart, nPart ) => {
      const color = bFileSplit ? aPart.color
        : fsModuleColor( aRec.id + ":" + nPart, vsColorUsed );
      if( !bFileSplit ){ vsColorUsed.push( color );}
      const implementation_group_ids = fss( vaModule.flatMap(( aModule ) => (
        ( aModule.implementation_groups || [])
          .filter(( aGroup ) => aPart.files.includes( aGroup.path )
            && ( aPart.specification_ids.length === 0
              || aGroup.specification_ids.some(( sId ) => (
                aPart.specification_ids.includes( sId )
              ))))
          .map(( aGroup ) => aGroup.implementation_id )
      )));
      return {
        id: "proposed-" + fsHash({ recommendation_id: aRec.id, nPart,
          files: fss( aPart.files ), specification_ids: fss( aPart.specification_ids ) }).slice( 0, 16 ),
        files: fss( aPart.files ),
        specification_ids: fss( aPart.specification_ids ),
        test_unit_ids: fss( aPart.test_unit_ids || []),
        cross_module_test_unit_ids: fss( aPart.cross_module_test_unit_ids || []),
        implementation_group_ids,
        implementation_groups: aPart.implementation_groups,
        ...( aPart.module_id ? { module_id: aPart.module_id } : {}),
        ...( aPart.module_name ? { module_name: aPart.module_name } : {}),
        source_statement_ids: aRec.kind === "specification-split"
          ? ( aRec.candidate_statements || []).map(( aStatement ) => aStatement.id )
          : fss( aPart.source_statement_ids || []),
        color
      };
    });
    vaProposal.push({
      id: aRec.id, kind: bFileSplit ? "file-split" : bMerge ? "merge" : "split",
      recommendation_kind: aRec.kind,
      source_module_ids: vsSourceModule,
      evidence_fingerprint: aRec.evidence_fingerprint,
      source_colors: vaModule.filter(( aModule ) => vsSourceModule.includes( aModule.id ))
        .map(( aModule ) => ({ id: aModule.id, color: aModule.color })),
      result_modules: vaResult,
      affected_specification_ids: fss( vaResult.flatMap(( aPart ) => aPart.specification_ids )
        .concat( vaResult.flatMap(( aPart ) => aPart.source_statement_ids || []))),
      affected_paths: aRec.affected_paths || [], evidence: aRec
    });
  });
  return vaProposal;
};

// @implements s-24b6lh
// @implements s-hij4vx
// @implements s-xaljji
// @implements s-dwxrnh
// #im-b770faed
// @tested-by #it-4qso4h
// @tested-by #ut-f62vs0
const faModuleReport = ( aModel, vaOpen, aNames = {}) => {
  const aModules = faModules( aModel, aNames );
  const aDependencies = faDependenciesByFile( aModel );
  const vaReportModule = aModules.modules.map(( aModule ) => ({
    ...aModule,
    implementation_groups: aModule.implementation_groups.map(( aGroup ) => {
      const { integration_test_unit_keys, ...aReportGroup } = aGroup;
      return {
        ...aReportGroup,
        integration_test_unit_ids: aGroup.integration_test_unit_ids || []
      };
    })
  }));
  const vaProposed = faProposedChanges( vaOpen, aModules.modules );
  const aGraph = {
    dependencies: aDependencies.vaDependency,
    unexamined_dependencies: aDependencies.vaUnexamined,
    modules: vaReportModule.map(( aModule ) => ({
      id: aModule.id, specification_ids: aModule.specification_ids,
      files: aModule.files, implementation_groups: aModule.implementation_groups
    })),
    unassigned_specification_ids: aModules.unassigned_specification_ids,
    recommendations: vaProposed.map(( aProposal ) => ({
      id: aProposal.id, evidence_fingerprint: aProposal.evidence_fingerprint,
      source_module_ids: aProposal.source_module_ids,
      result_modules: aProposal.result_modules.map(( aPart ) => ({
        files: aPart.files, specification_ids: aPart.specification_ids,
        implementation_group_ids: aPart.implementation_group_ids,
        source_statement_ids: aPart.source_statement_ids,
        test_unit_ids: aPart.test_unit_ids,
        module_id: aPart.module_id
      }))
    }))
  };
  return {
    schema_version: 2,
    graph_fingerprint: fsHash( aGraph ),
    modules: vaReportModule,
    unassigned_specification_ids: aModules.unassigned_specification_ids,
    recommendations: vaProposed
  };
};

module.exports = { faProposedChanges, faModuleReport };
