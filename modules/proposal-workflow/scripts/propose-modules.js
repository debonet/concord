"use strict";

const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faReadActiveModuleMap, faValidateModuleMap, fsModuleValidationIssue } = require(
  "../../concord-core/scripts/module-validation.js"
);
const { fzProposalCommand } = require( "./propose-modules-command.js" );
const { faProposalContext } = require( "./modularization-proposal-context.js" );
const { faState, faMotiveStatus, faScope, fsHead, asDisposition,
  fzWriteDecision } = require( "./modularization-state.js" );
const { faReadModuleMap, faReadProposals } = require(
  "./modularization-proposal-store.js"
);
const { fzApply } = require( "./module-proposal-apply.js" );
const { fzMark } = require( "./module-proposal-mark.js" );
const { fzWorklistCommand } = require( "./modularization-worklist.js" );

const sUsage = "usage: concord propose-modules --prompt [--module <module-id>] | --preview <proposal.json> | --submit <proposal.json> | --next [proposal-id] | --view <recommendation-id> | --mark <id> <disposition> --note <analysis> --intent <m-id> | --apply <recommendation-id> | --select <proposal-id> (--all | --module <module-id> [--module <module-id> ...]) | --stage <proposal-id> <module-id> behavior --note <targeted-test-evidence> | --complete <proposal-id> <module-id> --note <result> | --block <proposal-id> <module-id> --note <reason> | --reopen <proposal-id> <module-id> --note <reason>\n";

// @implements s-kt9f4v
// @tested-by #ut-pstg01
// @tested-by #ut-a7c4qz
// #im-e9dbe8d0
const faOptions = ( vsArg ) => {
  if( vsArg[ 0 ] === "--next" && vsArg.length <= 2
    && ( vsArg.length === 1 || /^mod-[a-f0-9]{16}$/.test( vsArg[ 1 ] ))){
    return { sMode: "next", sId: vsArg[ 1 ] || null };
  }
  if( vsArg.length === 3 && vsArg[ 0 ] === "--select"
    && /^mod-[a-f0-9]{16}$/.test( vsArg[ 1 ]) && vsArg[ 2 ] === "--all" ){
    return { sMode: "select", sId: vsArg[ 1 ], bAll: true, vsModule: [] };
  }
  if( vsArg.length >= 4 && vsArg[ 0 ] === "--select"
    && /^mod-[a-f0-9]{16}$/.test( vsArg[ 1 ])
    && vsArg.slice( 2 ).every(( sArg, n ) => n % 2 === 0
      ? sArg === "--module" : /^module-[a-f0-9]{16}$/.test( sArg ))
    && vsArg.length % 2 === 0 ){
    return { sMode: "select", sId: vsArg[ 1 ], bAll: false,
      vsModule: vsArg.filter(( _, n ) => n >= 3 && n % 2 === 1 ) };
  }
  if( vsArg.length === 5 && [ "--complete", "--block", "--reopen" ].includes( vsArg[ 0 ])
    && /^mod-[a-f0-9]{16}$/.test( vsArg[ 1 ])
    && /^module-[a-f0-9]{16}$/.test( vsArg[ 2 ])
    && vsArg[ 3 ] === "--note" && vsArg[ 4 ].trim() ){
    return { sMode: ({ "--complete": "complete", "--block": "block",
      "--reopen": "reopen" })[ vsArg[ 0 ]], sId: vsArg[ 1 ],
      sModule: vsArg[ 2 ], sNote: vsArg[ 4 ] };
  }
  if( vsArg.length === 6 && vsArg[ 0 ] === "--stage"
    && /^mod-[a-f0-9]{16}$/.test( vsArg[ 1 ])
    && /^module-[a-f0-9]{16}$/.test( vsArg[ 2 ])
    && vsArg[ 3 ] === "behavior"
    && vsArg[ 4 ] === "--note" && vsArg[ 5 ].trim() ){
    return { sMode: "stage", sId: vsArg[ 1 ], sModule: vsArg[ 2 ],
      sStage: vsArg[ 3 ], sNote: vsArg[ 5 ] };
  }
  if( vsArg[ 0 ] === "--prompt" && vsArg.length <= 3 ){
    if( vsArg.length === 1 ){ return { sMode: "prompt" }; }
    if( vsArg.length === 3 && vsArg[ 1 ] === "--module"
      && /^module-[a-f0-9]{16}$/.test( vsArg[ 2 ] )){
      return { sMode: "prompt", sModule: vsArg[ 2 ] };
    }
  }
  if( vsArg.length === 2 && [ "--preview", "--submit", "--view", "--apply" ]
    .includes( vsArg[ 0 ]) && vsArg[ 1 ].trim() ){
    if( [ "--view", "--apply" ].includes( vsArg[ 0 ])
      && !/^mod-[a-f0-9]{16}$/.test( vsArg[ 1 ] )){ return null; }
    return {
      sMode: ({ "--preview": "preview", "--submit": "submit",
        "--view": "view", "--apply": "apply" })[ vsArg[ 0 ]],
      sPath: [ "--preview", "--submit" ].includes( vsArg[ 0 ]) ? vsArg[ 1 ] : null,
      sId: [ "--view", "--apply" ].includes( vsArg[ 0 ]) ? vsArg[ 1 ] : null
    };
  }
  if( vsArg.length === 7 && vsArg[ 0 ] === "--mark"
    && vsArg[ 3 ] === "--note" && vsArg[ 5 ] === "--intent"
    && asDisposition.has( vsArg[ 2 ]) && vsArg[ 4 ].trim()
    && /^m-[a-z0-9]{6}$/.test( vsArg[ 6 ] ) ){
    return { sMode: "mark", sId: vsArg[ 1 ], sDisposition: vsArg[ 2 ],
      sNote: vsArg[ 4 ], sIntentId: vsArg[ 6 ] };
  }
  return null;
};

// @implements s-kt4e0l
// @implements s-bf118e
// @implements s-12f93c
// @implements s-065855
// @implements s-978af2
// @implements s-3vt8p9
// @implements s-v96rar
// @implements s-g3k6wp
// @implements s-bazdbr
// @implements s-8b01e5
// @implements s-8cbad8
// @tested-by #ut-518f52
// @tested-by #ut-pview1
// @tested-by #ut-1jhwqg
// @tested-by #ut-9sblnf
// @tested-by #ut-u6ekul
// @tested-by #ut-h4p9w2
// @tested-by #ut-e0gtbp
// @tested-by #ut-selbad
// @tested-by #ut-viewnf
// @tested-by #ut-maperr
// @tested-by #ut-prberr
// @tested-by #ut-mnerr1
// @tested-by #ut-ctxpr1
// @tested-by #ut-wldsp1
// @implements s-40e981
// @implements s-631ee6
// @implements s-8c3f22
// @implements s-3jgvyu
// @implements s-vbfb1e
// @implements s-3v7j9k
// @implements s-317e77
// @implements s-x7c3m5
// @implements s-d2m6v8
// #im-5c1a0b9e
const fzMain = ( vsArg, sRoot, fWrite, fWriteErr, aDeps = {}) => {
  const aOptions = faOptions( vsArg );
  if( aOptions === null ){
    fWriteErr( sUsage ); return 2;
  }
  if([ "select", "complete", "block", "reopen", "stage" ].includes( aOptions.sMode )){
    if( aOptions.sMode === "select" ){
      const aStructure = ( aDeps.faCheckModuleStructure || (( sDirRoot ) => {
        const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot );
        if( aContext.sProblem ){
          return { bValid: false, sProblem: aContext.sProblem };
        }
        const aMap = faReadActiveModuleMap( sDirRoot );
        if( aMap.sProblem ){
          return { bValid: false, sProblem: aMap.sProblem };
        }
        if( aMap.bMissing ){
          return { bValid: false,
            sProblem: "no accepted module map; apply a proposal before selecting modules" };
        }
        const aValidation = faValidateModuleMap(
          aContext.aModel, aMap.aMap, { sRoot: sDirRoot }
        );
        return { bValid: aValidation.bValid,
          vaIssue: aValidation.vaIssue };
      }))( sRoot );
      if( !aStructure.bValid ){
        const vsIssue = ( aStructure.vaIssue || []).map( fsModuleValidationIssue );
        fWriteErr( "propose-modules: module structure must validate before selecting a worklist"
          + ( aStructure.sProblem ? ": " + aStructure.sProblem : "" ) + "\n"
          + ( vsIssue.length ? vsIssue.join( "\n" ) + "\n" : "" ));
        return 2;
      }
    }
    return fzWorklistCommand( aOptions, sRoot, fWrite, fWriteErr );
  }
  if( aOptions.sMode === "next" ){
    const nWorklist = fzWorklistCommand( aOptions, sRoot, fWrite, fWriteErr );
    if( nWorklist !== null ){ return nWorklist; }
  }
  const aContext = ( aDeps.faContextModel || faContextModel )( sRoot );
  if( aContext.sProblem ){
    fWriteErr( "propose-modules: " + aContext.sProblem + "\n" ); return 2;
  }
  if( [ "prompt", "preview", "submit" ].includes( aOptions.sMode )){
    return fzProposalCommand( aOptions, sRoot, aContext.aModel, fWrite, fWriteErr );
  }

  const aMapRead = faReadModuleMap( sRoot, aContext.aModel );
  if( aMapRead.sProblem ){
    fWriteErr( "propose-modules: " + aMapRead.sProblem + "\n" ); return 2;
  }
  const aProposalRead = faReadProposals( sRoot, aContext.aModel, {
    aModuleMap: aMapRead.aMap
  });
  if( aProposalRead.sProblem ){
    fWriteErr( "propose-modules: " + aProposalRead.sProblem + "\n" ); return 2;
  }
  const vaRecommendation = aProposalRead.vaCurrent;
  if( aOptions.sMode === "view" ){
    const aCandidate = aProposalRead.vaCurrent.find(( aRec ) => aRec.id === aOptions.sId );
    if( !aCandidate ){
      fWriteErr( "propose-modules: no current proposal " + aOptions.sId + "\n" ); return 2;
    }
    fWrite( JSON.stringify({ recommendation_id: aCandidate.id,
      completeness: aCandidate.proposal_completeness,
      validation_issues: aCandidate.validation_issues,
      proposal: aCandidate.proposal,
      view_only: true }, null, 2 ) + "\n" );
    return 0;
  }
  const vsIntentDir = aDeps.vsIntentDir || aContext.reader?.fvsDirExpanded(
    aContext.reader.aConfig.dirs_intents || []
  ) || [];
  const aState = ( aDeps.faState || faState )( sRoot, vaRecommendation, {
    ...aDeps, aModel: aContext.aModel, vsIntentDir
  });
  if( aState.sProblem ){
    fWriteErr( "propose-modules: " + aState.sProblem + "\n" ); return 2;
  }
  const vaProposalRec = vaRecommendation.filter(( aRec ) => aRec.kind === "model-proposal" );
  const aProposalState = { ...aState,
    vaOpen: aState.vaOpen.filter(( aRec ) => aRec.kind === "model-proposal" ) };
  const aServices = {
    faMotiveStatus: aDeps.faMotiveStatus || faMotiveStatus,
    faScope: aDeps.faScope || faScope,
    fsHead: aDeps.fsHead || fsHead,
    fzWriteDecision: aDeps.fzWriteDecision || fzWriteDecision
  };
  if( aOptions.sMode === "next" ){
    const aCandidate = aState.vaOpen.find(( aRec ) => aRec.kind === "model-proposal");
    fWrite( JSON.stringify({
      remaining_count: aState.vaOpen.filter(( aRec ) => aRec.kind === "model-proposal").length,
      candidate: aCandidate || null,
      instructions: aCandidate
        ? "Concord does not invoke a model. Send the generated prompt and context to your model and submit its structured response. Present the full proposal, reasons, unresolved dependencies, cycle plans, and remediation tasks to the human; wait for the human's choice before editing project files. Record the human's verbatim motive, run concord remap, then use concord propose-modules --mark <id> <acted-upon|will-not-act-upon|defer-and-ask-later> --note <analysis> --intent <m-id>. For acted-upon, run concord propose-modules --apply <id>. Then run concord propose-modules --next."
        : "There are no current model proposals to review."
    }, null, 2 ) + "\n" );
    return 0;
  }
  const nMark = fzMark({
    aOptions, vaRecommendation: vaProposalRec, aState: aProposalState,
    aContext, vsIntentDir,
    sDirRoot: sRoot, fWrite, fWriteErr, aServices
  });
  if( nMark !== null ){ return nMark; }
  return fzApply({
    aOptions, vaRecommendation: vaProposalRec, aState: aProposalState,
    aContext: { ...aContext, aModel: aContext.aModel },
    sDirRoot: sRoot, aPreviousMap: aMapRead.aMap,
    fWrite, fWriteErr, fzReport: () => {},
    aDeps
  });
};

module.exports = { fzMain, fzProposeModules: fzMain, faOptions, sUsage,
  };
