"use strict";

const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const { fzWriteJsonAtomic } = require( "./modularization-json.js" );

const sModuleNamesPath = ".concord/module-names.json";
const fbNames = ( aNames ) => aNames !== null
  && typeof aNames === "object" && !Array.isArray( aNames )
  && Object.values( aNames ).every(( sName ) => typeof sName === "string" );

// @implements s-uvoyya
// @implements s-84nnom
// #im-409d2774
// @tested-by #ut-wabr8w
const faReadModuleNames = ( sRoot ) => {
  const sPath = path.join( sRoot, sModuleNamesPath );
  if( !fs.existsSync( sPath )){
    return { sProblem: null, nVersion: 4, aNames: {}, aLegacyNames: {} };
  }
  try{
    const aJson = JSON.parse( fs.readFileSync( sPath, "utf8" ));
    if( ![ 1, 2, 3, 4 ].includes( aJson.version ) || !fbNames( aJson.names )
      || ( aJson.version >= 3 && !fbNames( aJson.legacy_names ))
    ){
      return { sProblem: sPath + ": invalid module names file",
        nVersion: aJson.version, aNames: {}, aLegacyNames: {} };
    }
    return {
      sProblem: null,
      nVersion: aJson.version,
      aNames: aJson.names,
      aLegacyNames: aJson.version >= 3
        ? { ...aJson.legacy_names, ...( aJson.version === 3 ? aJson.names : {}) }
        : aJson.names
    };
  }
  catch( e ){
    return { sProblem: sPath + ": invalid or unreadable JSON (" + e.message + ")",
      nVersion: null, aNames: {}, aLegacyNames: {} };
  }
};

const fssImplementationIds = ( aModule ) => Array.from( new Set(
  aModule.implementation_group_ids || ( aModule.implementation_groups || [])
    .map(( aGroup ) => aGroup.implementation_id )
)).filter(( sId ) => typeof sId === "string").sort();

const fsModuleId = ( sImplementationId ) => "module-"
  + crypto.createHash( "sha256" )
    .update( JSON.stringify([ "module-anchor", sImplementationId ]))
    .digest( "hex" ).slice( 0, 16 );

// @implements s-aec5x1
// @implements s-4x6zii
// #im-7709116c
// @tested-by #ut-mqan48
const faModuleNamesForCurrent = (
  aNamesRead, aModules, aPreviousReport = null
) => {
  const nVersion = Number.isInteger( aNamesRead.nVersion )
    ? aNamesRead.nVersion : 4;
  const aNames = nVersion === 4 ? { ...aNamesRead.aNames } : {};
  const aLegacyNames = nVersion === 4
    ? { ...aNamesRead.aLegacyNames }
    : { ...aNamesRead.aNames, ...( aNamesRead.aLegacyNames || {}) };
  let bChanged = nVersion !== 4;
  const vaPrevious = Array.isArray( aPreviousReport?.modules )
    ? aPreviousReport.modules : [];
  aModules.forEach(( aModule ) => {
    if( typeof aNames[ aModule.id ] === "string" ){ return; }
    const sAnchorId = fssImplementationIds( aModule )[ 0 ];
    if( typeof sAnchorId !== "string" || fsModuleId( sAnchorId ) !== aModule.id ){
      return;
    }
    const aPrevious = vaPrevious.find(( aEntry ) => (
      fssImplementationIds( aEntry ).includes( sAnchorId )
      && ( typeof aLegacyNames[ aEntry.id ] === "string"
        || typeof aLegacyNames[ aEntry.composition_id ] === "string" )
    ));
    const sPreviousName = aPrevious && (
      aLegacyNames[ aPrevious.id ] || aLegacyNames[ aPrevious.composition_id ]
    );
    const cCurrentComposition = aModules.filter(( aCurrent ) => (
      aCurrent.composition_id === aModule.composition_id
    )).length;
    const sSameCompositionName = nVersion < 4 && vaPrevious.length === 0
      && cCurrentComposition === 1
      && typeof aLegacyNames[ aModule.composition_id ] === "string"
      ? aLegacyNames[ aModule.composition_id ] : null;
    if( sPreviousName || sSameCompositionName ){
      aNames[ aModule.id ] = sPreviousName || sSameCompositionName;
      bChanged = true;
    }
  });
  return { aNames, aLegacyNames, bChanged };
};

// @implements s-d5iq0i
// @implements s-s4jv0j
// @implements s-hwqitc
// #im-76e8bfab
// @tested-by #ut-yj7amq
// @tested-by #it-omag5b
const fzSaveModuleNames = ( sRoot, aNames, aLegacyNames ) => {
  if( !fbNames( aNames ) || !fbNames( aLegacyNames ) ){
    throw new Error( "invalid module names" );
  }
  fzWriteJsonAtomic( sRoot, sModuleNamesPath, {
    version: 4, names: aNames, legacy_names: aLegacyNames
  });
};

const fzSaveModuleName = ( sRoot, aNames, aLegacyNames, sId, sName ) => {
  if( !/^module-[a-f0-9]{16}$/.test( sId )){
    throw new Error( "invalid module id" );
  }
  const sClean = sName.trim().replace( /\s+/g, " " );
  const cWords = sClean === "" ? 0 : sClean.split( " " ).length;
  if( cWords < 1 || cWords > 4 ){
    throw new Error( "module names must contain one to four words" );
  }
  aNames[ sId ] = sClean;
  fzSaveModuleNames( sRoot, aNames, aLegacyNames );
};

module.exports = {
  faReadModuleNames, faModuleNamesForCurrent,
  fzSaveModuleName, fzSaveModuleNames, sModuleNamesPath
};
