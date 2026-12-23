"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faProposalContext, faPromptContext } = require( "./modularization-proposal-context.js" );
const { faProposalValidation } = require( "./modularization-proposal-validation.js" );
const { fzStoreProposal, faReadModuleMap } = require( "./modularization-proposal-store.js" );

// @implements s-v2k9fj
// @implements s-8orqhq
// @tested-by #ut-oy1axy
// #im-c3e9666f
const faCommandContext = ( aOptions, sRoot, aModel ) => {
  const aMapRead = faReadModuleMap( sRoot, aModel );
  if( aMapRead.sProblem ){ return { sProblem: aMapRead.sProblem }; }
  const aContext = faProposalContext( aModel, {
    aModuleMap: aMapRead.aMap,
    bAcceptedMapStale: aMapRead.bStale,
    sModule: aOptions.sModule
  });
  if( aContext.aContext.scope_problem ){
    return { sProblem: aContext.aContext.scope_problem };
  }
  return { aMapRead, aContext };
};

// @implements s-kt4e0l
// @implements s-s4t6bp
// @tested-by #ut-7baljj
// #im-81cb8dfa
const fzWriteProposalPrompt = ( aCommandContext, fWrite ) => {
  const { aMapRead, aContext } = aCommandContext;
  fWrite( JSON.stringify({
    prompt: aContext.sPrompt,
    accepted_module_map_stale: aMapRead.bStale,
    proposal_schema_version: 2,
    context: faPromptContext( aContext.aContext )
  }, null, 2 ) + "\n" );
  return 0;
};

// @implements s-12f93c
// @implements s-1881f3
// @implements s-9bc47b
// @implements s-fec634
// @tested-by #ut-32su9x
// @tested-by #ut-tyc8be
// @tested-by #ut-fpjzy1
// @tested-by #ut-storf1
// #im-3170c419
const fzReviewProposalFile = (
  aOptions, sRoot, aModel, aMapRead, aContext, fWrite, fWriteErr
) => {
  let aProposal;
  const sPath = path.resolve( sRoot, aOptions.sPath );
  try { aProposal = JSON.parse( fs.readFileSync( sPath, "utf8" )); }
  catch( e ){
    fWriteErr( "propose-modules: cannot read proposal " + sPath + ": " + e.message + "\n" );
    return 2;
  }
  const aValidation = faProposalValidation( aModel, aProposal, {
    aModuleMap: aMapRead.aMap, sRoot,
    sModule: aOptions.sModule
  });
  const aResult = {
    valid: aValidation.bValid,
    complete: aValidation.bComplete,
    completeness: aValidation.bComplete ? "complete" : "incomplete",
    recommendation_id: aValidation.aRecommendation?.id || null,
    project_fingerprint: aContext.sProjectFingerprint,
    validation_issues: aValidation.vaIssue,
    proposal: aValidation.aRecommendation?.proposal || aProposal
  };
  if( !aValidation.bValid || aOptions.sMode === "preview" ){
    fWrite( JSON.stringify(aResult, null, 2 ) + "\n" );
    return aValidation.bValid ? 0 : 2;
  }
  try {
    const sStoredPath = fzStoreProposal( sRoot, aValidation );
    fWrite( JSON.stringify({
      stored: true,
      recommendation_id: aValidation.aRecommendation.id,
      evidence_fingerprint: aValidation.aRecommendation.evidence_fingerprint,
      completeness: aValidation.aRecommendation.proposal_completeness,
      path: path.relative( sRoot, sStoredPath ).split( path.sep ).join( "/" ),
      next: "concord propose-modules --next"
    }, null, 2 ) + "\n" );
  }
  catch( e ){
    fWriteErr( "propose-modules: could not store proposal: " + e.message + "\n" );
    return 2;
  }
  return 0;
};

// @implements s-c09843
// @tested-by #ut-frab8r
// @tested-by #ut-aa7fkp
// @tested-by #ut-nxtmd1
// #im-0d4d3a69
const fzProposalCommand = ( aOptions, sRoot, aModel, fWrite, fWriteErr ) => {
  if( ![ "prompt", "preview", "proposal", "submit" ].includes( aOptions.sMode )){
    return null;
  }
  const aCommandContext = faCommandContext( aOptions, sRoot, aModel );
  if( aCommandContext.sProblem ){
    fWriteErr( "propose-modules: " + aCommandContext.sProblem + "\n" );
    return 2;
  }
  if( aOptions.sMode === "prompt" ){
    return fzWriteProposalPrompt( aCommandContext, fWrite );
  }
  return fzReviewProposalFile(
    aOptions, sRoot, aModel, aCommandContext.aMapRead,
    aCommandContext.aContext, fWrite, fWriteErr
  );
};

module.exports = {
  faCommandContext, fzWriteProposalPrompt, fzReviewProposalFile,
  fzProposalCommand
};
