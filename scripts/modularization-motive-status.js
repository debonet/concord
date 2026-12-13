"use strict";

const { reMotiveId } = require( "./modularization-state-common.js" );

// @implements s-d149sj
// #im-c1b6efa3
// @tested-by #it-0ybjv8
// @tested-by #ut-tpq3wn
const faMotiveStatus = ( aModel, sMotiveId, vsIntentDir = [] ) => {
  if( !reMotiveId.test( sMotiveId || "" )){
    return { sProblem: "intent reference is not a motive id" };
  }
  const vaMarker = ( aModel?.vaMarker || []).filter(( aMarker ) => (
    aMarker.sId === sMotiveId
  ));
  if( vaMarker.length !== 1 || vaMarker[ 0 ].sType !== "m"
    || vaMarker[ 0 ].bMalformed
  ){
    return { sProblem: vaMarker.length > 1
      ? "intent motive id is ambiguous" : "intent motive id does not resolve" };
  }
  const aMotive = vaMarker[ 0 ];
  const bInIntentDir = vsIntentDir.some(( sDir ) => (
    aMotive.sPath === sDir || aMotive.sPath.startsWith( sDir + "/" )
  ));
  if( !bInIntentDir ){
    return { sProblem: "motive is not in a configured intent directory" };
  }
  const maNext = new Map(( aModel.vaSupersession || []).map(( aEntry ) => [
    aEntry.sOld, aEntry.sNew
  ]));
  const maMotive = new Map(( aModel.vaMarker || []).filter(( aMarker ) => (
    aMarker.sType === "m" && aMarker.sId
  )).map(( aMarker ) => [ aMarker.sId, aMarker ]));
  const vaSuperseding = [];
  const asSeen = new Set([ sMotiveId ]);
  let sCurrent = sMotiveId;
  while( maNext.has( sCurrent )){
    const sNext = maNext.get( sCurrent );
    if( asSeen.has( sNext )){ break; }
    asSeen.add( sNext );
    const aNext = maMotive.get( sNext );
    vaSuperseding.push({ id: sNext, text: aNext?.sText || "" });
    sCurrent = sNext;
  }
  return {
    sProblem: null, aMotive, bCurrent: vaSuperseding.length === 0,
    vaSuperseding
  };
};

module.exports = { faMotiveStatus };
