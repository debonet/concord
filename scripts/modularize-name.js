"use strict";

// @implements s-s4jv0j
// @implements s-hwqitc
// @implements s-1p6mbf
// #im-79f2c0da
// @tested-by #it-omag5b
// @tested-by #ut-ho9ugl
const fnName = ({
  aOptions, aModules, aNamesCurrent, aContext, aState,
  sDirRoot, fWrite, fWriteErr, aServices
}) => {
  if( aOptions.sMode !== "name" ){ return null; }
  const aModule = aModules.modules.find(( aEntry ) => (
    aEntry.id === aOptions.sId
  ));
  if( !aModule ){
    fWriteErr( "modularize: no current module " + aOptions.sId + "\n" );
    return 2;
  }
  const aCurrentNames = { ...aNamesCurrent.aNames };
  try{
    aServices.fzSaveModuleName(
      sDirRoot, aCurrentNames, aNamesCurrent.aLegacyNames,
      aOptions.sId, aOptions.sName
    );
    aServices.fzWriteModuleReport(
      sDirRoot, aServices.faModuleReport(
        aContext.aModel, aState.vaOpen, aCurrentNames
      )
    );
  }
  catch( e ){
    fWriteErr( "modularize: " + e.message + "\n" );
    return 2;
  }
  fWrite( JSON.stringify({
    saved: true, module_id: aOptions.sId,
    name: aCurrentNames[ aModule.id ]
  }) + "\n" );
  return 0;
};

module.exports = { fnName };
