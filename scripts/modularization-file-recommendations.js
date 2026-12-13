"use strict";

const { fsTestIdentityTag, fss } = require( "./modularization-common.js" );
const { faRecommendation } = require( "./modularization-recommendation-common.js" );

// @implements s-iy4xht
// @implements s-6px9ja
// @implements s-4mr6tc
// @implements s-t1x8ia
// @implements s-f71p33
// @implements s-bhsava
// @implements s-q4dezf
// #im-70ee7414
// @tested-by #ut-w7g8pm
const faFilePurityRecommendations = ( aModel, vaModule ) => {
  const maModuleForSpec = new Map();
  vaModule.forEach(( aModule ) => ( aModule.specification_ids || []).forEach(( sId ) => (
    maModuleForSpec.set( sId, aModule )
  )));
  const vaRecommendation = [];
  const maSpecByPath = new Map();
  ( aModel.vaMarker || []).filter(( aMarker ) => (
    aMarker.sType === "s" && !aMarker.bMalformed && aMarker.sId
      && typeof aMarker.sPath === "string"
  )).forEach(( aMarker ) => {
    const vaMarker = maSpecByPath.get( aMarker.sPath ) || [];
    vaMarker.push( aMarker );
    maSpecByPath.set( aMarker.sPath, vaMarker );
  });
  maSpecByPath.forEach(( vaMarker, sPath ) => {
    const maGroup = new Map();
    vaMarker.forEach(( aMarker ) => {
      const aModule = maModuleForSpec.get( aMarker.sId );
      const sModuleId = aModule?.id || "unassigned";
      const aGroup = maGroup.get( sModuleId ) || {
        path: sPath, paths: [ sPath ], module_id: sModuleId,
        ...( aModule?.name ? { module_name: aModule.name } : {}),
        artifact_kind: "specification", specification_ids: [],
        source_statement_ids: []
      };
      aGroup.specification_ids.push( aMarker.sId );
      aGroup.source_statement_ids.push( aMarker.sId );
      maGroup.set( sModuleId, aGroup );
    });
    const vaGroup = Array.from( maGroup.values()).map(( aGroup ) => ({
      ...aGroup,
      specification_ids: fss( aGroup.specification_ids ),
      source_statement_ids: fss( aGroup.source_statement_ids )
    }));
    const nAssigned = vaGroup.filter(( aGroup ) => aGroup.module_id !== "unassigned").length;
    if( nAssigned > 1 ){
      vaRecommendation.push( faRecommendation(
        "specification-file-split", vaGroup, null,
        { identity: { module_groups: vaGroup.map(( aGroup ) => ({
          module_id: aGroup.module_id,
          specification_ids: aGroup.source_statement_ids
        }))}, fields: { module_groups: vaGroup }}
      ));
    }
  });

  const maTestByPath = new Map();
  ( aModel.vaTestParsed || []).forEach(( aTest ) => {
    const aPath = maTestByPath.get( aTest.sPath ) || {
      maGroup: new Map(), bHasModuleUnit: false, bHasIntegration: false
    };
    ( aTest.vaCall || []).filter(( aCall ) => (
      aCall.sKind === "test" && typeof aCall.sUnitId === "string"
    )).forEach(( aCall ) => {
      const sBareId = aCall.sUnitId.replace( /^#/, "" );
      const sTestKind = aCall.sTestKind
        || ( sBareId.startsWith( "it-" ) ? "integration"
          : sBareId.startsWith( "ut-" ) ? "unit" : null );
      const sTestId = fsTestIdentityTag( sBareId, sTestKind );
      if( sTestId === null ){ return; }
      const vaProven = aCall.vaStmt || aCall.vaStmtLinked || [];
      const vsSpec = fss( vaProven.map(( aStmt ) => aStmt.sId ));
      const maCallModule = new Map();
      vsSpec.forEach(( sId ) => {
        const aModule = maModuleForSpec.get( sId );
        const sModuleId = aModule?.id || "unassigned";
        const aGroup = maCallModule.get( sModuleId ) || {
          module: aModule || null, specification_ids: []
        };
        aGroup.specification_ids.push( sId );
        maCallModule.set( sModuleId, aGroup );
      });
      if( sTestKind === "integration" ){
        aPath.bHasIntegration = true;
        const aGroup = aPath.maGroup.get( "unassigned" ) || {
          path: aTest.sPath, paths: [ aTest.sPath ],
          module_id: "unassigned", module_name: "unassigned",
          artifact_kind: "test", specification_ids: [], test_unit_ids: [],
          cross_module_test_unit_ids: []
        };
        aGroup.specification_ids.push( ...vsSpec );
        aGroup.test_unit_ids.push( sTestId );
        if( Array.from( maCallModule.keys()).filter(( sId ) => (
          sId !== "unassigned"
        )).length > 1 ){
          aGroup.cross_module_test_unit_ids.push( sTestId );
        }
        aPath.maGroup.set( "unassigned", aGroup );
        return;
      }
      if( maCallModule.size === 0 ){ return; }
      const vsAssigned = Array.from( maCallModule.keys()).filter(( sId ) => (
        sId !== "unassigned"
      ));
      if( sTestKind === "unit" && vsAssigned.length > 0 ){
        aPath.bHasModuleUnit = true;
      }
      const bCross = vsAssigned.length > 1;
      maCallModule.forEach(( aCallModule, sModuleId ) => {
        const aGroup = aPath.maGroup.get( sModuleId ) || {
          path: aTest.sPath, paths: [ aTest.sPath ], module_id: sModuleId,
          ...( aCallModule.module?.name
            ? { module_name: aCallModule.module.name } : {}),
          artifact_kind: "test", specification_ids: [], test_unit_ids: [],
          cross_module_test_unit_ids: []
        };
        aGroup.specification_ids.push( ...aCallModule.specification_ids );
        aGroup.test_unit_ids.push( sTestId );
        if( bCross ){
          aGroup.cross_module_test_unit_ids.push( sTestId );
        }
        aPath.maGroup.set( sModuleId, aGroup );
      });
    });
    if( aPath.maGroup.size > 0 ){
      maTestByPath.set( aTest.sPath, aPath );
    }
  });
  maTestByPath.forEach(( aPath, sPath ) => {
    const vaGroup = Array.from( aPath.maGroup.values()).map(( aGroup ) => ({
      ...aGroup,
      specification_ids: fss( aGroup.specification_ids ),
      test_unit_ids: fss( aGroup.test_unit_ids ),
      cross_module_test_unit_ids: fss( aGroup.cross_module_test_unit_ids )
    }));
    const nAssigned = vaGroup.filter(( aGroup ) => (
      aGroup.module_id !== "unassigned"
    )).length;
    if( nAssigned > 1 || ( aPath.bHasModuleUnit && aPath.bHasIntegration )){
      vaRecommendation.push( faRecommendation(
        "test-file-split", vaGroup, null,
        { identity: { module_groups: vaGroup.map(( aGroup ) => ({
          module_id: aGroup.module_id,
          test_unit_ids: aGroup.test_unit_ids,
          specification_ids: aGroup.specification_ids,
          cross_module_test_unit_ids: aGroup.cross_module_test_unit_ids
        }))}, fields: { module_groups: vaGroup }}
      ));
    }
  });
  return vaRecommendation;
};

module.exports = { faFilePurityRecommendations };
