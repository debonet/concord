"use strict";

const { faModules } = require( "./modularization.js" );

// @implements s-gq57is
// @tested-by #ut-l6j3wn
// @tested-by #ut-5o77ty
// @tested-by #ut-y7kcey
// @tested-by #ut-jualjm
// #im-85a8d02b
const fsInferredLegacyTestKind = ( aModel, aCall, sTestPath ) => {
  const vaCodeRef = aModel.vaCodeRef || aModel.aLines?.vaCodeRef || [];
  const vsTarget = aCall.sUnitId?.startsWith( "t-" )
    ? [ "#" + aCall.sUnitId ]
    : [ aCall.sLegacyUnitId ].filter( Boolean ).map(( sId ) => (
      sTestPath + "#" + sId
    ));
  const vaRef = vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "tested-by" && vsTarget.includes( aRef.sTarget )
  ));
  if( vaRef.length === 0 || vaRef.some(( aRef ) => aRef.sReason !== null )){
    return null;
  }
  const vaImpl = vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "implements" && aRef.sReason === null
  ));
  const maRegion = new Map();
  vaRef.forEach(( aRef ) => vaImpl.filter(( aImpl ) => (
    ( aImpl.sPathCode || aImpl.sPath ) === ( aRef.sPathCode || aRef.sPath )
      && aImpl.nSourceStartLine < aRef.nSourceEndLine
      && aImpl.nSourceEndLine > aRef.nSourceStartLine
  )).forEach(( aImpl ) => {
    const sPath = aImpl.sPathCode || aImpl.sPath;
    const sKey = JSON.stringify([
      sPath, aImpl.nSourceStartLine, aImpl.nSourceEndLine
    ]);
    maRegion.set( sKey, { sPath, nStart: aImpl.nSourceStartLine,
      nEnd: aImpl.nSourceEndLine });
  }));
  if( maRegion.size === 0 ){ return null; }
  const aModules = faModules( aModel );
  const vsModule = new Set();
  for( const aRegion of maRegion.values()){
    const vaMatch = aModules.modules.filter(( aModule ) => (
      ( aModule.implementation_groups || []).some(( aGroup ) => (
        aGroup.path === aRegion.sPath
          && aGroup.start_line === aRegion.nStart
          && aGroup.end_line === aRegion.nEnd
      ))
    ));
    if( vaMatch.length !== 1 ){ return null; }
    vsModule.add( vaMatch[ 0 ].id );
  }
  return maRegion.size === 1 && vsModule.size === 1
    ? "unit" : "integration";
};

module.exports = { fsInferredLegacyTestKind };
