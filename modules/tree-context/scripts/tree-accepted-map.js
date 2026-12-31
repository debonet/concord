"use strict";

const { faImplementationRegions } = require(
  "../../concord-core/scripts/modularization-regions.js"
);
const { fsModuleColor, fss } = require(
  "../../concord-core/scripts/modularization-common.js"
);

const fsPosix = ( sPath ) => typeof sPath === "string"
  ? sPath.replace( /\\/g, "/" ) : "";
const fbInside = ( sPath, sDirectory ) => sPath === sDirectory
  || sPath.startsWith( sDirectory.replace( /\/$/u, "" ) + "/" );

// @implements s-hy74j6
// @implements s-ykfg0k
// @implements s-h2k6mv
// @implements s-r7k2mc
// @implements s-b3b298
// @tested-by #ut-r7cm2k
// @tested-by #ut-amap02
// @tested-by #ut-amap03
// #im-c6457856
const faModulesFromAcceptedMap = ( aModel, aMap ) => {
  const vaSpec = ( aModel.vaMarker || []).filter(( aMarker ) => (
    aMarker.sType === "s" && aMarker.sId && !aMarker.bMalformed
      && !aMarker.bPlaceholder
  ));
  const vaImplementation = faImplementationRegions( aModel );
  const vaUnit = ( aModel.vaCallTest || []).filter(( aCall ) => (
    aCall.sKind === "test" && aCall.sTestKind === "unit" && aCall.sUnitId
  ));
  const vaFiles = [
    ...( aModel.vaSpecParsed || []).map(( aFile ) => ({ path: fsPosix( aFile.sPath ), kind: "spec" })),
    ...( aModel.vaCode || []).map(( aFile ) => ({ path: fsPosix( aFile.sPath ), kind: "code" })),
    ...( aModel.vaTestParsed || []).map(( aFile ) => ({ path: fsPosix( aFile.sPath ), kind: "test" }))
  ];
  const vsColors = [];
  const vsOwnedSpec = new Set();
  const maModule = new Map(( aMap?.modules || []).map(( aModule ) => [ aModule.id, aModule ]));
  const fbDescendantOf = ( aCandidate, sAncestorId ) => {
    let sParent = aCandidate.parent_module_id || null;
    const vsSeen = new Set();
    while( sParent && !vsSeen.has( sParent )){
      if( sParent === sAncestorId ){ return true; }
      vsSeen.add( sParent );
      sParent = maModule.get( sParent )?.parent_module_id || null;
    }
    return false;
  };
  const modules = ( aMap?.modules || []).map(( aModule ) => {
    const sDirectory = fsPosix( aModule.directory ).replace( /\/$/u, "" );
    const vsSourceFile = new Set( aModule.source_files || []);
    const fbBelowPrivateChild = ( sPath ) => ( aMap?.modules || []).some(( aChild ) => (
      fbDescendantOf( aChild, aModule.id )
        && fbInside( fsPosix( sPath ), fsPosix( aChild.directory ).replace( /\/$/u, "" ))
    ));
    const fbOwned = ( sPath ) => !fbBelowPrivateChild( sPath )
      && ( fbInside( fsPosix( sPath ), sDirectory ) || vsSourceFile.has( fsPosix( sPath )));
    const vaModuleFiles = vaFiles.filter(( aFile ) => fbOwned( aFile.path ));
    ( aModule.source_files || []).forEach(( sPath ) => {
      if( !vaModuleFiles.some(( aFile ) => aFile.path === fsPosix( sPath ))){
        vaModuleFiles.push({ path: fsPosix( sPath ), kind: "source" });
      }
    });
    const specification_ids = fss( vaSpec.filter(( aMarker ) => fbOwned( aMarker.sPath ))
      .map(( aMarker ) => aMarker.sId ));
    specification_ids.forEach(( sId ) => vsOwnedSpec.add( sId ));
    const implementation_groups = vaImplementation.filter(( aRegion ) => fbOwned( aRegion.path ))
      .map(( aRegion ) => ({
        path: aRegion.path,
        start_line: aRegion.start_line,
        end_line: aRegion.end_line,
        implementation_id: aRegion.implementation_id,
        specification_ids: aRegion.specification_ids,
        test_unit_ids: aRegion.test_unit_ids,
        integration_test_unit_ids: aRegion.integration_test_unit_ids,
        integration_test_unit_keys: aRegion.integration_test_unit_keys,
        test_paths: aRegion.test_paths
      }));
    const implementation_group_ids = fss( implementation_groups.map(( aRegion ) => (
      aRegion.implementation_id
    )));
    const unit_test_ids = fss( vaUnit.filter(( aCall ) => fbOwned( aCall.sPath ))
      .map(( aCall ) => aCall.sUnitId.startsWith( "#" ) ? aCall.sUnitId : "#" + aCall.sUnitId ));
    const color = fsModuleColor( aModule.id, vsColors );
    vsColors.push( color );
    return {
      ...aModule,
      files: fss( vaModuleFiles.map(( aFile ) => aFile.path )),
      implementation_files: fss( vaModuleFiles.filter(( aFile ) => aFile.kind === "code" )
        .map(( aFile ) => aFile.path )),
      specification_ids,
      unit_test_ids,
      implementation_groups,
      implementation_group_ids,
      color
    };
  });
  return { modules, unassigned_specification_ids: fss(
    vaSpec.filter(( aMarker ) => !vsOwnedSpec.has( aMarker.sId ))
      .map(( aMarker ) => aMarker.sId )
  ) };
};

module.exports = { faModulesFromAcceptedMap };
