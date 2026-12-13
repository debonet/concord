"use strict";

const { fsPlace } = require( "./spec-map-observations-shared.js" );
const { fbStale } = require( "./spec-map-observations-status.js" );

// @implements s-hj6k2p
// #im-ea1878e7
// @tested-by #it-i2y4h4
// @tested-by #ut-viwzrw
const fsLineForTargetQuery = ( aTarget, aKit ) => {
  const bResolves = aTarget.bForm && aTarget.aMarker !== null;
  return "target " + ( aTarget.sId || aTarget.sTarget ) + "  " + [
    bResolves ? "resolves" : "does not resolve",
    aTarget.sType === "s" ? "hash-free"
      : aTarget.sStamp !== null ? "stamped" : "unstamped",
    bResolves && fbStale( aTarget ) ? "stale" : "not stale",
    bResolves && aKit.fbSatisfied( aTarget.aMarker )
      ? "satisfied"
      : "not satisfied"
  ].join( "  " );
};

// @implements s-hj6k2p
// #im-eeacc658
// @tested-by #ut-06nli8
const fsStatusForQuery = ( aObservations, aEntry ) => {
  if( aEntry.sReason !== null ){ return "malformed (" + aEntry.sReason + ")";}
  return aObservations.vaObs.find(( aObs ) => (
    aObs.nLine === aEntry.nLine
  )).sStatus;
};

// @implements s-hj6k2p
// @implements s-l4dvnu
// #im-9df8d2ad
// @tested-by #it-cqme54
// @tested-by #it-4w83tv
// @tested-by #ut-z4alvl
const faSidObservation = ( aObservations, sId, aKit ) => {
  const vaEntry = aObservations.vaEntry.filter(( aEntry ) => (
    aEntry.sId === sId
  ));
  if( vaEntry.length !== 1 ){
    return {
      sOut: null,
      sErr: vaEntry.length === 0
        ? "query: no observation entry holds " + sId + "\n"
        : "query: " + sId + " is held by " + vaEntry.length
          + " observation entries\n"
    };
  }
  const aEntry = vaEntry[ 0 ];
  return {
    sOut: [
      fsPlace( aEntry ) + "  " + sId + "  "
        + ( aEntry.sTitle || aEntry.sHeading ),
      "status: " + fsStatusForQuery( aObservations, aEntry )
    ].concat(
      aEntry.vaTarget.map(( aTarget ) => fsLineForTargetQuery( aTarget, aKit )),
      aObservations.vaCitation
        .filter(( aCitation ) => aCitation.sId === sId )
        .map(( aCitation ) => "cited " + fsPlace( aCitation ))
    ).join( "\n" ) + "\n",
    sErr: null
  };
};

module.exports = { fsLineForTargetQuery, fsStatusForQuery, faSidObservation };
