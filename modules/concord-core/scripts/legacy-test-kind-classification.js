"use strict";

// @implements s-gq57is
// @implements s-xoicck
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
  const vaImpl = vaCodeRef.concat( aModel.aLines?.vaImplements || [])
    .filter(( aRef ) => (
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
  return maRegion.size === 1 ? "unit" : "integration";
};

module.exports = { fsInferredLegacyTestKind };
