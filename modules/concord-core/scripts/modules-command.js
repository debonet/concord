"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sUsage = "usage: concord modules rename <module-id> <new-name>";
const reModuleId = /^module-[a-f0-9]{16}$/u;
const fbNameValid = ( sName ) => typeof sName === "string"
  && sName.length > 0 && sName.length <= 120
  && sName.trim() === sName
  && !/[\u0000-\u001f\u007f]/u.test( sName );

// @implements s-a4x8c2
// @implements s-b7v1p9
// @implements s-c2r5n8
// @implements s-d9k3m1
// @tested-by #ut-mren01
// #im-cc9f7bb2
const fzModulesCommand = ( vsArg, sRoot, fWrite, fWriteErr ) => {
  if( vsArg.length !== 3 || vsArg[ 0 ] !== "rename" ){
    fWriteErr( sUsage + "\n" );
    return 2;
  }
  const sId = vsArg[ 1 ];
  const sName = vsArg[ 2 ];
  if( !reModuleId.test( sId )){
    fWriteErr( "modules rename: invalid module id " + JSON.stringify( sId ) + "\n" );
    return 2;
  }
  if( !fbNameValid( sName )){
    fWriteErr( "modules rename: new name must be 1 to 120 characters, have no surrounding whitespace, and contain no control characters\n" );
    return 2;
  }
  const sPath = path.join( sRoot, ".concord/module-map.json" );
  let aMap;
  try { aMap = JSON.parse( fs.readFileSync( sPath, "utf8" )); }
  catch( e ){
    fWriteErr( "modules rename: cannot read accepted module map " + sPath
      + ": " + e.message + "\n" );
    return 2;
  }
  if( !aMap || aMap.schema_version !== 2 || !Array.isArray( aMap.modules )){
    fWriteErr( "modules rename: accepted module map is malformed: " + sPath + "\n" );
    return 2;
  }
  const vaMatches = aMap.modules.filter(( aModule ) => aModule?.id === sId );
  if( vaMatches.length !== 1 ){
    fWriteErr( "modules rename: unknown or ambiguous module id " + sId + "\n" );
    return 2;
  }
  if( aMap.modules.some(( aModule ) => aModule?.id !== sId
    && aModule?.name === sName
  )){
    fWriteErr( "modules rename: another accepted module already uses the name "
      + JSON.stringify( sName ) + "\n" );
    return 2;
  }
  const aModule = vaMatches[ 0 ];
  if( aModule.name === sName ){
    fWrite( `modules rename: ${sId} is already named ${JSON.stringify( sName )}\n` );
    return 0;
  }
  const sTemp = sPath + ".tmp-" + process.pid;
  try {
    aModule.name = sName;
    fs.writeFileSync( sTemp, JSON.stringify( aMap, null, 2 ) + "\n", "utf8" );
    fs.renameSync( sTemp, sPath );
  }
  catch( e ){
    try { fs.unlinkSync( sTemp ); } catch {}
    fWriteErr( "modules rename: cannot update accepted module map: " + e.message + "\n" );
    return 2;
  }
  fWrite( `modules rename: ${sId} is now named ${JSON.stringify( sName )}\n` );
  return 0;
};

module.exports = { fbNameValid, fzModulesCommand };
