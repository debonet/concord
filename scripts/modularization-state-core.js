"use strict";

const {
  fsScopeKey, faScope
} = require( "./modularization-state-common.js" );
const { faReadDecisions } = require( "./modularization-decision-reader.js" );
const { faMotiveStatus } = require( "./modularization-motive-status.js" );
const { fsHead } = require( "./modularization-head.js" );

// @implements s-pnavjm
// @implements s-7kswmf
// @implements s-9i97pn
// @implements s-63p7d2
// @implements s-dp7dk9
// @implements s-y01qso
// @implements s-e9tqv6
// @implements s-4v1kam
// @implements s-oh9m03
// @implements s-3cm5ob
// #im-d4e15bcc
// @tested-by #it-jkgwre
// @tested-by #ut-3uq7ou
// @tested-by #ut-ct0djx
// @tested-by #ut-cb9pdt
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
    if( aRec.kind === "file-split" ){ return false; }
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

// @implements s-4988vs
// @implements s-7kswmf
// #im-a3dd69f2
// @tested-by #it-kb6he3
// @tested-by #ut-buohfz
const fvaGateEntry = ( aState ) => aState.sProblem !== null
  ? [{ sLine: `(45) modularization decision records: ${aState.sProblem}`, bRefuses: true }]
  : aState.vaOpen.map(( aRecommendation ) => ({
    sLine: `(45) ${aRecommendation.id} ${aRecommendation.kind}: `
      + aRecommendation.affected_paths.join( ", " )
      + "; review with concord modularize --next",
    bRefuses: true
  }));

module.exports = { faState, fvaGateEntry };
