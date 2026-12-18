"use strict";

const { fvsWhyForTarget } = require( "./observation-target-status.js" );

// @implements s-h8n2vf
// #im-af89c36b
// @tested-by #ut-0kzpur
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

module.exports = { fsStatusForHold, faStatusForEntry };
