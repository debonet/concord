"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "./project-relationship-context.js" );
const { faRecommendations, faState, faModules, faModuleReport,
  faReadModuleNames, faReadModuleReport } = require( "./modularization.js" );
const { fsJsonForHtml, fsTreePage } = require( "./tree-render.js" );
const { fsNodeId, faSnippetForGroup, faTreeSources,
  faFunctionNavigationGroups, faMarkdownNavigationGroups,
  fAssignNavigationTags, fAddSupersessionEdges, faSourceRegion,
  faTreeData } = require( "./tree-data.js" );

const sUsage = "usage: concord tree [--output <path>]\n";

// @implements s-e4hinp
// @implements s-nkhd6o
// @tested-by #ut-2cf7ze
// #im-a2248016
const faTreeRequest = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const aArgs = faArgs( vsArg );
  if( aArgs !== null && aArgs.bHelp ){
    fWrite( sUsage );
    return { nExit: 0 };
  }
  if( aArgs === null ){
    fWriteErr( sUsage );
    return { nExit: 2 };
  }
  const fModel = aDeps.faTreeModel || faContextModel;
  const aFs = aDeps.fs || fs;
  let aProject;
  try{
    aProject = fModel( sDirRoot );
  }
  catch( xError ){
    fWriteErr(
      "tree: unable to read the project Concord map: " + xError.message + "\n"
    );
    return { nExit: 2 };
  }
  if( aProject.sProblem !== null ){
    fWriteErr( "tree: " + aProject.sProblem + "\n" );
    return { nExit: 2 };
  }
  return { nExit: null, aArgs, aProject, aFs };
};

// @implements s-wlm9lb
// @implements s-ss3jyn
// @implements s-bsz0yt
// @implements s-pan26u
// @implements s-f3680t
// @implements s-kgnw53
// @implements s-a3a9d6
// @tested-by #it-mcswrt
// @tested-by #it-r8cx4m
// @tested-by #it-9ochbo
// @tested-by #ut-ef2681
// @tested-by #ut-l86qx9
// #im-fb412aca
const fzWriteTreePage = ( aRequest, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const { aArgs, aProject, aFs } = aRequest;
  try{
    const sOutputPath = path.resolve( sDirRoot, aArgs.sOutput );
    const aNamesRead = ( aDeps.faReadModuleNames || faReadModuleNames )( sDirRoot );
    const sNamesProblem = aNamesRead.sProblem;
    const aNames = aNamesRead.aNames || {};
    const aCurrentModules = ( aDeps.faModules || faModules )(
      aProject.aModel, aNames
    );
    const vaUnnamed = aCurrentModules.modules.filter(( aModule ) => {
      const sName = aModule.name;
      const cWords = typeof sName === "string" && sName.trim() !== ""
        ? sName.trim().split( /\s+/ ).length : 0;
      return cWords < 1 || cWords > 4;
    });
    if( vaUnnamed.length > 0 ){
      const sNameCommands = vaUnnamed.map(( aModule ) => (
        `  ${aModule.id}: concord modularize --name ${aModule.id} "<1-4-word-name>"`
      )).join( "\n" );
      const sReason = sNamesProblem
        ? ` The module-name store could not be verified: ${sNamesProblem}.`
        : "";
      fWriteErr(
        `tree: cannot generate a page until every current module has a saved 1-to-4-word name.${sReason}\n`
        + `Name each module, then retry:\n${sNameCommands}\n`
        + "No tree page was written; any existing output file is unchanged.\n"
      );
      return 2;
    }
    let sModuleReportStatus = sNamesProblem
      ? "Module names could not be read: " + sNamesProblem : "";
    let aModuleReport = null;
    if( !sNamesProblem ){
      const vaRecommendation = faRecommendations( aProject.aModel );
      const vsIntentDir = aProject.reader?.fvsDirExpanded(
        aProject.reader.aConfig.dirs_intents || []
      ) || [];
      const aState = faState( sDirRoot, vaRecommendation, {
        aModel: aProject.aModel, vsIntentDir
      });
      if( aState.sProblem !== null ){
        sModuleReportStatus = "Suggested changes unavailable: " + aState.sProblem;
      }
      else{
        const aCurrentReport = faModuleReport(
          aProject.aModel, aState.vaOpen, aNames
        );
        const aSaved = ( aDeps.faReadModuleReport || faReadModuleReport )( sDirRoot );
        if( aSaved.sProblem !== null ){
          sModuleReportStatus = "Suggested changes report is invalid; run concord modularize to refresh it.";
        }
        else if( aSaved.aReport === null ){
          sModuleReportStatus = "Run concord modularize to create a Suggested changes report.";
        }
        else if( aSaved.aReport.graph_fingerprint !== aCurrentReport.graph_fingerprint ){
          sModuleReportStatus = "Suggested changes report is out of date; run concord modularize to refresh it.";
        }
        else{
          aModuleReport = {
            ...aSaved.aReport,
            modules: aCurrentReport.modules,
            unassigned_specification_ids: aCurrentReport.unassigned_specification_ids
          };
          sModuleReportStatus = "";
        }
      }
    }
    const sHtml = fsTreePage( faTreeData( aProject.aModel, {
      aModuleReport, aNames, sModuleReportStatus
    }));
    aFs.mkdirSync( path.dirname( sOutputPath ), { recursive: true });
    aFs.writeFileSync( sOutputPath, sHtml, "utf8" );
    fWrite( aArgs.sOutput + "\n" );
    return 0;
  }
  catch( xError ){
    fWriteErr( "tree: unable to write HTML page: " + xError.message + "\n" );
    return 1;
  }
};

// @implements s-e4hinp
// #im-6568e00a
// @tested-by #it-u95llp
// @tested-by #it-hun7yr
// @tested-by #ut-n7c88y
// @tested-by #it-9ochbo
const faArgs = ( vsArg ) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    return { bHelp: true };
  }
  if( vsArg.length === 0 ){
    return { sOutput: "tmp/concord-tree.html" };
  }
  if( vsArg.length === 2 && vsArg[ 0 ] === "--output"
    && vsArg[ 1 ].trim() !== ""
  ){
    return { sOutput: vsArg[ 1 ] };
  }
  return null;
};


// @implements s-e4hinp
// @implements s-48tk0i
// @tested-by #it-u95llp
// @tested-by #it-hun7yr
// @tested-by #it-9ochbo
// @tested-by #ut-mx0jv1
// #im-8cdc37ed
const fzTree = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const aRequest = faTreeRequest( vsArg, sDirRoot, fWrite, fWriteErr, aDeps );
  if( aRequest.nExit !== null ){ return aRequest.nExit;}
  return fzWriteTreePage( aRequest, sDirRoot, fWrite, fWriteErr, aDeps );
};

module.exports = { faArgs, fsNodeId, faSnippetForGroup, faTreeSources,
  faFunctionNavigationGroups, faMarkdownNavigationGroups,
  fAssignNavigationTags, fAddSupersessionEdges,
  faSourceRegion, faTreeData, fsJsonForHtml, fsTreePage, faTreeRequest,
  fzWriteTreePage, fzTree };
