"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../module-df1928771e9f36ba/project-index/scripts/project-relationship-context.js" );
const { faProposedChanges } = require( "./tree-proposal-preview.js" );
const { faReadModuleMap, faReadProposals } =
  require( "../../module-f2ed34cd721f0baa/scripts/modularization-proposal-store.js" );
const { faModulesFromAcceptedMap } = require( "./tree-accepted-map.js" );
const { faValidateModuleMap } = require( "../../module-df1928771e9f36ba/scripts/module-validation.js" );
const { fsJsonForHtml, fsTreePage } = require( "./tree-render.js" );
const { fsHash } = require( "../../module-df1928771e9f36ba/scripts/modularization-common.js" );
const { fsNodeId, faSnippetForGroup, faTreeSources,
  faFunctionNavigationGroups, faMarkdownNavigationGroups,
  fAssignNavigationTags, fAddSupersessionEdges, faSourceRegion,
  faTreeData } = require( "./tree-data.js" );

const sUsage = "usage: concord tree [--output <path>]\n";

// @implements s-e4hinp
// @implements s-nkhd6o
// @implements s-74c6d4
// @tested-by #ut-2cf7ze
// @tested-by #ut-b2ky1h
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
// @implements s-agwj07
// @implements s-ds32tf
// @implements s-p3h2fz
// @implements s-d9v2hp
// @tested-by #it-9ochbo
// @tested-by #ut-ef2681
// @tested-by #ut-l86qx9
// @tested-by #ut-vi1swg
// @tested-by #ut-b014go
// @tested-by #ut-j8mrl4
// @tested-by #ut-odbwvt
// @tested-by #ut-dqe8yl
// #im-fb412aca
const fzWriteTreePage = ( aRequest, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const { aArgs, aProject, aFs } = aRequest;
  try{
    const sOutputPath = path.resolve( sDirRoot, aArgs.sOutput );
    const aModuleMapRead = ( aDeps.faReadModuleMap || faReadModuleMap )(
      sDirRoot, aProject.aModel
    );
    if( aModuleMapRead.sProblem || aModuleMapRead.bStale ){
      fWriteErr( "tree: "
        + ( aModuleMapRead.sProblem || ".concord/module-map.json is stale; generate and review a replacement proposal" )
        + "\nNo tree page was written; any existing output file is unchanged.\n"
      );
      return 2;
    }
    const bHasAcceptedMap = aModuleMapRead.aMap !== null;
    const vaAllSpec = ( aProject.aModel.vaMarker || []).filter(( aMarker ) => (
      aMarker.sType === "s" && !aMarker.bMalformed && aMarker.sId
    )).map(( aMarker ) => aMarker.sId );
    const aCurrentModules = bHasAcceptedMap
      ? faModulesFromAcceptedMap( aProject.aModel, aModuleMapRead.aMap )
      : { modules: [], unassigned_specification_ids: vaAllSpec };
    const vaCrossModuleFinding = bHasAcceptedMap
      ? faValidateModuleMap( aProject.aModel, aModuleMapRead.aMap, { sRoot: sDirRoot })
        .vaIssue.filter(( aIssue ) => aIssue.code === "cross-module-relationship")
      : [];
    const maModuleName = new Map(( aModuleMapRead.aMap?.modules || []).map(( aModule ) => (
      [ aModule.id, aModule.name ]
    )));
    const vsCrossModuleFinding = vaCrossModuleFinding.map(( aIssue ) => (
      `Validation finding: ${aIssue.module_ids.map(( sId ) => (
        maModuleName.get( sId ) || sId
      )).join( " / " )}: ${aIssue.message}`
    ));
    const aProposalRead = ( aDeps.faReadProposals || faReadProposals )(
      sDirRoot, aProject.aModel, { aModuleMap: aModuleMapRead.aMap }
    );
    const sModuleReportStatus = aProposalRead.sProblem
      ? "Suggested changes unavailable: " + aProposalRead.sProblem
      : [ bHasAcceptedMap ? "" : "No accepted module map; run concord propose-modules --prompt to propose modules.",
        ...vsCrossModuleFinding ].filter( Boolean ).join( " " );
    const aModuleReport = aProposalRead.sProblem ? null : {
      ownership_source: bHasAcceptedMap ? "accepted directory-root module map" : "unassigned",
      accepted_map_fingerprint: bHasAcceptedMap ? fsHash( aModuleMapRead.aMap ) : null,
      recommendations: faProposedChanges( aProposalRead.vaCurrent,
        aCurrentModules.modules )
    };
    const sHtml = fsTreePage( faTreeData( aProject.aModel, {
      aModules: aCurrentModules, aModuleReport, aNames: {}, sModuleReportStatus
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
