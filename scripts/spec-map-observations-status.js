"use strict";

const { fsPlace } = require( "./spec-map-observations-shared.js" );

// @implements s-m3x7q2
// #im-e1688d13
// @tested-by #ut-kjfehd
// @tested-by #it-i2y4h4
const fbStale = ( aTarget ) => (
  aTarget.sType !== "s" && aTarget.sStamp !== null
  && aTarget.sStamp !== aTarget.aMarker.sHash
);

// @implements s-comu8t
// #im-1b251eae
// @tested-by #ut-gg46qw
const fvsWhyForTarget = ( aTarget, bRulesCited, aKit ) => [
  aTarget.sType === "i" && aTarget.sStamp === null ? "unstamped" : null,
  fbStale( aTarget ) ? "stale" : null,
  aKit.fbSatisfied( aTarget.aMarker )
    ? null
    : aTarget.sType === "s" ? "unproved" : "not passed",
  aTarget.sType === "i" && bRulesCited
    ? "hand check cited from a rules file"
    : null
].filter( Boolean );

// @implements s-h8n2vf
// @tested-by #ut-0kzpur
// #im-af89c36b
const fsStatusForHold = ( aEntry, vaHold ) => {
  if( aEntry.bPlaceholder ){ return "placeholder";}
  if( !aEntry.bTargets ){ return "open";}
  return vaHold.length === 0 ? "retirable" : "pending";
};

// @implements s-h8n2vf
// #im-e8bea11c
// @tested-by #ut-9w2ifn
// @tested-by #it-4exioy
const faStatusForEntry = ( aEntry, vaCitation, aKit ) => {
  const vaCited = vaCitation.filter(( aCitation ) => (
    aEntry.sId !== null && aCitation.sId === aEntry.sId
  ));
  const bRulesCited = vaCited.some(( aCitation ) => aCitation.bRules );
  const vaHold = aEntry.bPlaceholder
    ? []
    : aEntry.vaTarget
      .map(( aTarget ) => ({
        sId: aTarget.sId,
        vsWhy: fvsWhyForTarget( aTarget, bRulesCited, aKit )
      }))
      .filter(( aHold ) => aHold.vsWhy.length > 0 );
  return {
    sStatus: fsStatusForHold( aEntry, vaHold ), vaHold, cCited: vaCited.length
  };
};

// @implements s-cz0mnp
// @tested-by #ut-9yps1j
// #im-11abf367
const fvsLineForObservation = ( aObs, aKit ) => [
  fsPlace( aObs ) + "  " + ( aObs.sId || "placeholder" ) + "  "
  + aKit.fsWords( aObs.sTitle ) + "  " + aObs.sStatus + "  cited "
  + aObs.cCited
].concat( aObs.vaHold.map(( aHold ) => (
  "  " + aHold.sId + "  " + aHold.vsWhy.join( ", " )
)));

// @implements s-99gqqj
// #im-810e2945
// @tested-by #it-gr3ze5
// @tested-by #ut-u4gkzg
const faEntryBad = ( aEntry, aKit ) => ({
  ...aEntry,
  sLine: fsPlace( aEntry ) + "  " + aKit.fsWords( aEntry.sHeading ) + "  ("
    + aEntry.sReason + ")"
});

module.exports = {
  fbStale, fvsWhyForTarget, fsStatusForHold, faStatusForEntry,
  fvsLineForObservation, faEntryBad
};
