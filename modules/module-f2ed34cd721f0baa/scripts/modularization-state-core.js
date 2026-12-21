"use strict";

const {
  fsScopeKey, faScope
} = require(
  "./modularization-state-common.js"
);
const { faReadDecisions } = require(
  "./modularization-decision-reader.js"
);
const { faMotiveStatus } = require(
  "./modularization-motive-status.js"
);
const { fsHead } = require(
  "./modularization-head.js"
);

// @implements s-65g8dz
// @implements s-n6q2v4
// @implements s-a3m8k5
// @implements s-r7p2c9
// @implements s-b4w9k2
// @implements s-vbfb1e
// #im-d4e15bcc
// @tested-by #ut-kkdgmk
// @tested-by #ut-z8m4p2
// @tested-by #ut-sterr1
const faState = ( sRoot, vaRecommendation, aDeps = {} ) => {
  const aRead = faReadDecisions( sRoot );
  if( aRead.sProblem !== null ){
    return { ...aRead, vaOpen: vaRecommendation };
  }
  const maCurrent = new Map( vaRecommendation.map(( aRec ) => [ aRec.id, aRec ]));
  const maIntent = new Map();
  for( const aRecord of aRead.maRecord.values()){
    if( aRecord.intent_id === undefined ){ continue; }
    if( aDeps.aModel === undefined ){
      return { ...aRead, vaOpen: vaRecommendation,
        sProblem: "cannot verify decision motive without a Concord model" };
    }
    const aStatus = faMotiveStatus(
      aDeps.aModel, aRecord.intent_id, aDeps.vsIntentDir || []
    );
    if( aStatus.sProblem !== null ){
      return { ...aRead, vaOpen: vaRecommendation,
        sProblem: `${aRecord.id}: ${aStatus.sProblem}` };
    }
    maIntent.set( aRecord.id, aStatus );
  }
  let sHead = undefined;
  const fHead = aDeps.fsHead || fsHead;
  const fbNeedHead = Array.from( aRead.maRecord.values()).some(( aRec ) => (
    aRec.disposition === "defer-and-ask-later"
      && maCurrent.get( aRec.id )?.evidence_fingerprint === aRec.evidence_fingerprint
      && maIntent.get( aRec.id )?.bCurrent
  ));
  if( fbNeedHead ){ sHead = fHead( sRoot ); }
  const fbHasCurrentIntent = ( aRecord ) => (
    aRecord.intent_id !== undefined && maIntent.get( aRecord.id )?.bCurrent
  );
  const vaSupersededIntent = Array.from( aRead.maRecord.values()).flatMap(( aRecord ) => {
    const aStatus = maIntent.get( aRecord.id );
    return aRecord.disposition === "will-not-act-upon"
      && aRecord.scope !== undefined && aStatus?.vaSuperseding.length
      ? [{
        intent_id: aRecord.intent_id,
        note: aRecord.note,
        scope: aRecord.scope,
        motive_text: aStatus.aMotive.sText,
        superseded_by: aStatus.vaSuperseding
      }]
      : [];
  });
  const fbSatisfied = ( aRec ) => {
    const sScope = fsScopeKey( faScope( aRec ));
    const aWillNot = Array.from( aRead.maRecord.values()).find(( aDecision ) => (
      aDecision.disposition === "will-not-act-upon"
      && aDecision.scope !== undefined
      && fsScopeKey( aDecision.scope ) === sScope
      && fbHasCurrentIntent( aDecision )
    ));
    if( aWillNot !== undefined ){ return true; }
    const aDecision = aRead.maRecord.get( aRec.id );
    if( !aDecision || !fbHasCurrentIntent( aDecision )
      || aDecision.evidence_fingerprint !== aRec.evidence_fingerprint
    ){
      return false;
    }
    if( aDecision.disposition !== "defer-and-ask-later" ){ return true; }
    return sHead !== null && aDecision.head === sHead;
  };
  return {
    sProblem: null, maRecord: aRead.maRecord, sHead,
    vaSupersededIntent,
    vaOpen: vaRecommendation.filter(( aRec ) => !fbSatisfied( aRec ))
  };
};

module.exports = { faState };
