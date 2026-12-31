"use strict";

const { fzWriteModuleMap } = require(
  "./modularization-proposal-store.js"
);
const { faProposalContext } = require( "./modularization-proposal-context.js" );
const { faProposalValidation } = require( "./modularization-proposal-validation.js" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fzMain: fzMove } = require( "../../concord-core/scripts/concord-move.js" );
const { faModuleDirectoryAssignments } = require( "./module-directory-paths.js" );

// @implements s-q6n7w2
// @implements s-v4h8c1
// @implements s-k3f9x2
// @tested-by #ut-qm42w8
// @tested-by #ut-6a8d2f
// #im-003dfc2c
const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );
const faProposalMoveArgs = ( aModel, aProposal ) => {
  const maPath = new Map();
  const maLine = new Map();
  ( aModel.vaMarker || []).forEach(( aMarker ) => {
    maPath.set( aMarker.sId, fsPosix( aMarker.sPath ));
    maLine.set( aMarker.sId, aMarker.nLine || 0 );
  });
  ( aModel.aLines?.vaImplements || []).forEach(( aRef ) => {
    if( aRef.sReason === null && aRef.sImplementationId ){
      const sTag = "#im-" + aRef.sImplementationId.replace( /^#?im-/, "" );
      maPath.set( sTag, fsPosix( aRef.sPathCode || aRef.sPath ));
      maLine.set( sTag, aRef.nLine || 0 );
    }
  });
  ( aModel.vaCallTest || []).forEach(( aCall ) => {
    if( aCall.sUnitId ){
      const sTag = "#" + aCall.sUnitId.replace( /^#/, "" );
      maPath.set( sTag, fsPosix( aCall.sPath ));
      maLine.set( sTag, aCall.nFirstLine || aCall.nLine || 0 );
    }
  });
  const maDestination = new Map();
  const maDeclaredDestination = new Map();
  const vaSplit = [
    ...( aProposal.remediation_tasks || []).filter(( aTask ) => aTask?.kind === "file-split" ),
    ...( aProposal.file_split_plan || []).map(( aPlan ) => ({
      kind: "file-split", artifact_groups: aPlan.artifact_groups || []
    }))
  ];
  for( const aTask of vaSplit ){
    for( const aGroup of aTask.artifact_groups || [] ){
      if( aGroup.application === "manual" ){ continue; }
      if( typeof aGroup.target_path !== "string" || !aGroup.target_path.trim() ){
        return { vaArg: [], vaMove: [], sProblem:
          "a file-split group has no destination path" };
      }
      const sDestination = fsPosix( aGroup.target_path );
      for( const sRawId of aGroup.artifact_ids || [] ){
        if( typeof sRawId !== "string" || !sRawId ){
          return { vaArg: [], vaMove: [], sProblem:
            "a file-split group contains an invalid artifact identity" };
        }
        const sTag = sRawId.startsWith( "#" ) ? sRawId : "#" + sRawId;
        const sSource = maPath.get( sTag ) || maPath.get( sRawId );
        if( !sSource ){
          return { vaArg: [], vaMove: [], sProblem:
            "proposal move plan cannot resolve source location for " + sTag };
        }
        const sDeclared = maDeclaredDestination.get( sTag );
        if( sDeclared !== undefined ){
          return { vaArg: [], vaMove: [], sProblem:
            sTag + ( sDeclared === sDestination
              ? " is repeated in the proposal move plan"
              : " is assigned to multiple move destinations" ) };
        }
        maDeclaredDestination.set( sTag, sDestination );
        if( sSource === sDestination ){ continue; }
        const vsTag = maDestination.get( sDestination ) || [];
        vsTag.push( sTag );
        maDestination.set( sDestination, vsTag );
      }
    }
  }
  const vaMove = Array.from( maDestination, ([ sDestination, vsTag ]) => ({
    destination: sDestination,
    tags: vsTag.slice().sort(( sA, sB ) => (
      ( maPath.get( sA ) || "" ).localeCompare( maPath.get( sB ) || "" )
      || ( maLine.get( sA ) || 0 ) - ( maLine.get( sB ) || 0 )
      || sA.localeCompare( sB )
    ))
  }));
  return { vaMove, vaArg: vaMove.flatMap(( aGroup ) => [
    ...aGroup.tags, aGroup.destination
  ]), sProblem: null };
};

// @implements s-yvyzbz
// @implements s-lkd5w4
// @implements s-a252ec
// @implements s-70d9ed
// @implements s-76a4aa
// @implements s-c2xp4n
// @implements s-f956ca
// @implements s-b3f0m9
// @implements s-h4p7x1
// @implements s-6x5r2m
// @implements s-a7d2e5
// @implements s-4g2ld5
// @implements s-19q3kw
// @implements s-l5qcmt
// @tested-by #ut-k8r3mw
// @tested-by #ut-a4z2mx
// @tested-by #ut-v7ove6
// @tested-by #ut-b2a6rv
// @tested-by #ut-nezwmr
// @tested-by #it-papp1y
// @tested-by #ut-mdir09
// @implements s-p8m4cz
// @implements s-aa3e22
// @implements s-d91d58
// @implements s-8n7r4q
// @implements s-54ecb4
// @implements s-54ecb5
// @implements s-4j81xk
// @implements s-pz3md8
// #im-6c8e4703
const fzApply = ({ aOptions, vaRecommendation, aState, aContext,
  sDirRoot, aPreviousMap, fWrite, fWriteErr, fzReport, aDeps = {} }) => {
  if( aOptions.sMode !== "apply" ){ return null; }
  const aCandidate = vaRecommendation.find(( aRec ) => (
    aRec.id === aOptions.sId && aRec.kind === "model-proposal"
  ));
  if( !aCandidate ){
    fWriteErr( `propose-modules: no current valid proposal ${aOptions.sId}; run concord propose-modules --prompt again if the project changed\n` );
    return 2;
  }
  const aDecision = aState.maRecord.get( aCandidate.id );
  if( aDecision?.disposition !== "acted-upon"
    || aDecision.evidence_fingerprint !== aCandidate.evidence_fingerprint
    || !aDecision.intent_id
  ){
    fWriteErr( `propose-modules: proposal ${aCandidate.id} requires a current acted-upon decision and linked human motive before apply\n` );
    return 2;
  }
  const vaSpecSplit = [
    ...( Array.isArray( aCandidate.proposal.file_split_plan )
      ? aCandidate.proposal.file_split_plan : []).flatMap(( aPlan ) => (
        aPlan?.artifact_groups || []
      )),
    ...( aCandidate.proposal.remediation_tasks || []).filter(( aTask ) => (
      aTask?.kind === "file-split"
    )).flatMap(( aTask ) => aTask.artifact_groups || [])
  ].filter(( aGroup ) => ( aGroup.artifact_ids || []).some(( sId ) => (
    typeof sId === "string" && /^#?s-/.test( sId )
  )));
  const vaIndexedSpecPath = ( aContext.aModel.vaSpecParsed || []).map(( aFile ) => (
    String( aFile.sPath || "" ).replace( /\\/g, "/" )
  ));
  const fAllowFirstMapRoot = ( aModule, sDirectory ) => !aPreviousMap
    && vaSpecSplit.some(( aGroup ) => {
      const sTarget = String( aGroup.target_path || "" ).replace( /\\/g, "/" );
      return aGroup.module_id === aModule.id
        && sTarget.startsWith( sDirectory + "/" )
        && vaIndexedSpecPath.includes( sTarget );
    });
  const aRootPreflight = faModuleDirectoryAssignments(
    aCandidate.proposal.modules, aPreviousMap, sDirRoot,
    { fAllowExistingRoot: fAllowFirstMapRoot,
      vaParentDirectory: aContext.aModel.aFiles?.aConfig?.dirs_module_parent
        || [ "modules" ] }
  );
  if( aRootPreflight.vaIssue.length ){
    fWriteErr( "propose-modules: module-root preflight refused; no moves were applied\n"
      + JSON.stringify( aRootPreflight.vaIssue, null, 2 ) + "\n" );
    return 2;
  }
  if( vaSpecSplit.length ){
    const aPreflight = faProposalValidation( aContext.aModel, aCandidate.proposal, {
      aModuleMap: aPreviousMap, sRoot: sDirRoot
    });
    if( !aPreflight.bValid ){
      fWriteErr( `propose-modules: proposal-wide preflight refused ${aPreflight.vaIssue.length} finding(s); no moves were applied\n` );
      fWriteErr( JSON.stringify( aPreflight.vaIssue, null, 2 ) + "\n" );
      return 2;
    }
  }
  const aMovePlan = faProposalMoveArgs( aContext.aModel, aCandidate.proposal );
  if( aMovePlan.sProblem ){
    fWriteErr( "propose-modules: cannot build the proposal-wide move batch: "
      + aMovePlan.sProblem + "\n" );
    return 2;
  }
  let sMoveReport = "";
  if( aMovePlan.vaArg.length ){
    let sMoveError = "";
    const nMove = ( aDeps.fzMove || fzMove )( aMovePlan.vaArg, sDirRoot,
      ( s ) => { sMoveReport += s; }, ( s ) => { sMoveError += s; }, aDeps );
    if( nMove !== 0 ){
      fWriteErr( sMoveError );
      fWriteErr( "propose-modules: accepted module map was not written because the proposal-wide concord move batch failed\n" );
      return nMove;
    }
  }
  let aMap;
  try {
    const aFresh = aMovePlan.vaArg.length
      ? ( aDeps.faContextModel || faContextModel )( sDirRoot )
      : aContext;
    if( aFresh.sProblem ){
      throw new Error( "moves completed but re-indexing failed: " + aFresh.sProblem );
    }
    const aProposal = structuredClone( aCandidate.proposal );
    aProposal.modules.forEach(( aModule ) => {
      aModule.directory = aRootPreflight.maDirectory.get( aModule.id );
    });
    const aProposalContext = faProposalContext(
      aFresh.aModel, { aModuleMap: aPreviousMap }
    );
    aProposal.project_fingerprint = aProposalContext.sProjectFingerprint;
    aProposal.unexamined_dependencies = aProposalContext.aContext.unexamined_dependencies;
    aMap = fzWriteModuleMap(
      sDirRoot, aProposal, aProposalContext.aContext, aPreviousMap,
      { vaTask: aCandidate.proposal.remediation_tasks || [],
        sRecommendationId: aCandidate.id }
    );
    fzReport( aMap, aFresh.aModel );
  }
  catch( e ){
    fWriteErr( "propose-modules: could not apply module map: " + e.message + "\n" );
    return 2;
  }
  fWrite( JSON.stringify({
    applied: true,
    recommendation_id: aCandidate.id,
    human_intent_id: aDecision.intent_id,
    module_ids: aMap.modules.map(( aModule ) => aModule.id),
    proposal_completeness: aCandidate.proposal_completeness,
    pending_remediation: aMap.pending_remediation,
    proposal_move_batch: aMovePlan.vaMove,
    move_report: sMoveReport,
    next: "concord validate"
  }, null, 2 ) + "\n" );
  return 0;
};

module.exports = { fzApply, faProposalMoveArgs };
