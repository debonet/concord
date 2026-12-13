"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzWriteJsonAtomic } = require( "./modularization-json.js" );

const sModuleReportPath = ".concord/modularization-report.json";

// @implements s-en28jf
// @implements s-if5ad2
// @implements s-s7yq4d
// @implements s-lfuv1c
// @implements s-i088ic
// @implements s-m8a5yo
// #im-d0a023a2
// @tested-by #it-0e1f1q
// @tested-by #ut-0m026p
const fzWriteModuleReport = ( sRoot, aReport ) => (
  fzWriteJsonAtomic( sRoot, sModuleReportPath, aReport )
);

// @implements s-xaljji
// @implements s-dwxrnh
// @implements s-4ysfoc
// @implements s-ul56pn
// #im-e223dd77
// @tested-by #it-4qso4h
// @tested-by #ut-g08vpe
const faReadModuleReport = ( sRoot ) => {
  const sPath = path.join( sRoot, sModuleReportPath );
  if( !fs.existsSync( sPath )){ return { sProblem: null, aReport: null }; }
  try{
    const aReport = JSON.parse( fs.readFileSync( sPath, "utf8" ));
    const fbStrings = ( aValue ) => Array.isArray( aValue )
      && aValue.every(( sValue ) => typeof sValue === "string" );
    const fbModule = ( aModule ) => aModule !== null
      && typeof aModule === "object"
      && /^module-[a-f0-9]{16}$/.test( aModule.id )
      && fbStrings( aModule.specification_ids )
      && fbStrings( aModule.files )
      && Array.isArray( aModule.implementation_groups )
      && aModule.implementation_groups.every(( aGroup ) => (
        aGroup !== null && typeof aGroup === "object"
        && typeof aGroup.path === "string"
        && Number.isInteger( aGroup.start_line )
        && Number.isInteger( aGroup.end_line )
        && /^#im-[a-f0-9]{8}$/.test( aGroup.implementation_id )
        && fbStrings( aGroup.specification_ids )
        && Array.isArray( aGroup.test_unit_ids )
        && aGroup.test_unit_ids.every(( sId ) => /^#ut-[a-z0-9]{6}$/.test( sId ))
        && Array.isArray( aGroup.integration_test_unit_ids )
        && aGroup.integration_test_unit_ids.every(( sId ) => /^#it-[a-z0-9]{6}$/.test( sId ))
        && fbStrings( aGroup.test_paths )
      ))
      && ( aModule.name === null || typeof aModule.name === "string" )
      && typeof aModule.color === "string";
    const fbProposal = ( aProposal ) => aProposal !== null
      && typeof aProposal === "object"
      && typeof aProposal.id === "string"
      && [ "split", "merge", "file-split" ].includes( aProposal.kind )
      && typeof aProposal.recommendation_kind === "string"
      && fbStrings( aProposal.source_module_ids )
      && Array.isArray( aProposal.source_colors )
      && aProposal.source_colors.every(( aColor ) => (
        aColor !== null && typeof aColor === "object"
        && typeof aColor.id === "string" && typeof aColor.color === "string"
      ))
      && Array.isArray( aProposal.result_modules )
      && aProposal.result_modules.every(( aModule ) => (
        aModule !== null && typeof aModule === "object"
        && typeof aModule.id === "string"
        && fbStrings( aModule.files )
        && fbStrings( aModule.specification_ids )
        && fbStrings( aModule.implementation_group_ids )
        && aModule.implementation_group_ids.every(( sId ) => (
          /^#im-[a-f0-9]{8}$/.test( sId )
        ))
        && fbStrings( aModule.source_statement_ids )
        && ( aModule.module_id === undefined || typeof aModule.module_id === "string" )
        && ( aModule.module_name === undefined || typeof aModule.module_name === "string" )
        && ( aModule.test_unit_ids === undefined || fbStrings( aModule.test_unit_ids ))
        && ( aModule.cross_module_test_unit_ids === undefined
          || fbStrings( aModule.cross_module_test_unit_ids ))
        && typeof aModule.color === "string"
      ))
      && fbStrings( aProposal.affected_specification_ids )
      && fbStrings( aProposal.affected_paths )
      && ( aProposal.kind !== "file-split" || (
        [ "specification-file-split", "test-file-split" ]
          .includes( aProposal.recommendation_kind )
        && aProposal.result_modules.every(( aModule ) => (
          typeof aModule.module_id === "string"
          && typeof aModule.module_name === "string"
          && aModule.files.length === 1
          && ( aProposal.recommendation_kind === "specification-file-split"
            ? aModule.source_statement_ids.length > 0
            : aModule.test_unit_ids.length > 0 )
        ))
      ))
      && aProposal.evidence !== null && typeof aProposal.evidence === "object";
    if( aReport.schema_version !== 2
      || typeof aReport.graph_fingerprint !== "string"
      || !Array.isArray( aReport.modules ) || !aReport.modules.every( fbModule )
      || !fbStrings( aReport.unassigned_specification_ids )
      || !Array.isArray( aReport.recommendations )
      || !aReport.recommendations.every( fbProposal )
    ){
      return { sProblem: sPath + ": invalid modularization report", aReport: null };
    }
    return { sProblem: null, aReport };
  }
  catch( e ){
    return { sProblem: sPath + ": invalid or unreadable JSON (" + e.message + ")",
      aReport: null };
  }
};

module.exports = { faReadModuleReport, fzWriteModuleReport, sModuleReportPath };
