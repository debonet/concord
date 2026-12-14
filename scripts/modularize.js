"use strict";

const { fsHead, faRecommendations, faState, faMotiveStatus, faScope,
  fsScopeKey, asDisposition, fzWriteDecision, faModules, faModuleReport,
  faReadModuleNames, faModuleNamesForCurrent, faReadModuleReport,
  fzSaveModuleName, fzSaveModuleNames, fzWriteModuleReport } = require( "./modularization.js" );
const { faCandidateForOutput } = require( "./modularize-output.js" );
const { fnName } = require( "./modularize-name.js" );
const { fzSummary } = require( "./modularize-summary.js" );
const { fzCount } = require( "./modularize-count.js" );
const { fzNext } = require( "./modularize-next.js" );
const { fzMark } = require( "./modularize-mark.js" );

const sUsage = "usage: concord modularize [--count | --next | --view <id> | --name <module-id> <1-4-word-name> | --mark <id> <disposition> --note <analysis> --intent <m-id>]\n";

const faOptions = ( vsArg ) => {
  if( vsArg.length === 0 ){
    return { sMode: "summary" };
  }
  if( vsArg.length === 1 && vsArg[ 0 ] === "--count" ){
    return { sMode: "count" };
  }
  if( vsArg.length === 1 && vsArg[ 0 ] === "--next" ){
    return { sMode: "next" };
  }
  if( vsArg.length === 2 && vsArg[ 0 ] === "--view"
    && /^mod-[a-f0-9]{16}$/.test( vsArg[ 1 ] )
  ){
    return { sMode: "view", sId: vsArg[ 1 ] };
  }
  if( vsArg.length === 3 && vsArg[ 0 ] === "--name"
    && /^module-[a-f0-9]{16}$/.test( vsArg[ 1 ] )
    && vsArg[ 2 ].trim() !== ""
  ){
    return { sMode: "name", sId: vsArg[ 1 ], sName: vsArg[ 2 ] };
  }
  if( vsArg.length === 7 && vsArg[ 0 ] === "--mark"
    && vsArg[ 3 ] === "--note" && vsArg[ 5 ] === "--intent"
    && asDisposition.has( vsArg[ 2 ] ) && vsArg[ 4 ].trim()
    && /^m-[a-z0-9]{6}$/.test( vsArg[ 6 ] )
  ){
    return {
      sMode: "mark", sId: vsArg[ 1 ], sDisposition: vsArg[ 2 ],
      sNote: vsArg[ 4 ], sIntentId: vsArg[ 6 ]
    };
  }
  return null;
};

// @implements s-zu8917
// @implements s-1rmjts
// @implements s-ohlodn
// @implements s-uyfi8b
// @implements s-4mr6tc
// #im-3cf9041b
// @tested-by #ut-xomp49
// @tested-by #ut-dyvfm4
// @tested-by #ut-f3i6bz
// @tested-by #it-0ybjv8
// @tested-by #it-726x5z
// @tested-by #ut-exz2kl
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const aOptions = faOptions( vsArg );
  if( aOptions === null ){
    fWriteErr( sUsage );
    return 2;
  }
  const { faContextModel } = require( "./project-relationship-context.js" );
  const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot );
  if( aContext.sProblem !== null ){
    fWriteErr( `modularize: ${aContext.sProblem}\n` );
    return 2;
  }
  const vaRecommendation = faRecommendations( aContext.aModel );
  const vsIntentDir = aDeps.vsIntentDir || aContext.reader?.fvsDirExpanded(
    aContext.reader.aConfig.dirs_intents || []
  ) || [];
  const aState = faState( sDirRoot, vaRecommendation, {
    ...aDeps, aModel: aContext.aModel, vsIntentDir
  });
  if( aState.sProblem !== null ){
    fWriteErr( `modularize: ${aState.sProblem}\n` );
    return 2;
  }

  const aNamesRead = ( aDeps.faReadModuleNames || faReadModuleNames )( sDirRoot );
  if( aNamesRead.sProblem !== null ){
    fWriteErr( "modularize: " + aNamesRead.sProblem + "\n" );
    return 2;
  }
  const faModulesForRun = aDeps.faModules || faModules;
  const aModuleSeed = faModulesForRun( aContext.aModel, {} );
  const aPreviousReportRead = ( aDeps.faReadModuleReport || faReadModuleReport )(
    sDirRoot
  );
  const aNamesCurrent = ( aDeps.faModuleNamesForCurrent
    || faModuleNamesForCurrent )(
    aNamesRead, aModuleSeed.modules,
    aPreviousReportRead.sProblem === null ? aPreviousReportRead.aReport : null
  );
  if( aNamesCurrent.bChanged ){
    try{
      ( aDeps.fzSaveModuleNames || fzSaveModuleNames )(
        sDirRoot, aNamesCurrent.aNames, aNamesCurrent.aLegacyNames
      );
    }
    catch( e ){
      fWriteErr( "modularize: " + e.message + "\n" );
      return 2;
    }
  }
  const aModules = faModulesForRun( aContext.aModel, aNamesCurrent.aNames );
  const aServices = {
    faModuleReport: aDeps.faModuleReport || faModuleReport,
    fzSaveModuleName: aDeps.fzSaveModuleName || fzSaveModuleName,
    fzWriteModuleReport: aDeps.fzWriteModuleReport || fzWriteModuleReport,
    faMotiveStatus: aDeps.faMotiveStatus || faMotiveStatus,
    faScope: aDeps.faScope || faScope,
    fsHead: aDeps.fsHead || fsHead,
    fzWriteDecision: aDeps.fzWriteDecision || fzWriteDecision
  };
  const nName = fnName({
    aOptions, aModules, aNamesCurrent, aContext, aState,
    sDirRoot, fWrite, fWriteErr, aServices
  });
  if( nName !== null ){ return nName; }
  const fWriteReport = ( vaOpen ) => (
    ( aDeps.fzWriteModuleReport || fzWriteModuleReport )(
      sDirRoot, ( aDeps.faModuleReport || faModuleReport )(
        aContext.aModel, vaOpen, aNamesCurrent.aNames
      )
    )
  );
  try { fWriteReport( aState.vaOpen ); }
  catch( e ){
    fWriteErr( "modularize: could not write module report: " + e.message + "\n" );
    return 2;
  }

  const nSummary = fzSummary( aOptions, aModules, aState, fWrite );
  if( nSummary !== null ){ return nSummary; }
  const nCount = fzCount( aOptions, aState, fWrite );
  if( nCount !== null ){ return nCount; }
  const nNext = fzNext({ aOptions, aState, fWrite, fWriteErr });
  if( nNext !== null ){ return nNext; }
  const nMark = fzMark({
    aOptions, vaRecommendation, aState, aContext, vsIntentDir,
    sDirRoot, fWrite, fWriteErr, fWriteReport, aServices
  });
  if( nMark !== null ){ return nMark; }
  return 2;
};

module.exports = { fzMain, faOptions, faCandidateForOutput, sUsage };
