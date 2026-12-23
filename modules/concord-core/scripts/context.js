"use strict";

const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fRunPhase } = require( "./command-timing.js" );
const {
  faGraph, faLegacyTestNode,
  fsCodeRegionKey, fsRegionDetail, fsFileDetail
} = require( "./context/context-graph.js" );
const { fvsIntentTerms, fvaMotiveMatch } = require( "./context/context-intent-match.js" );
const {
  fvaNodesOrdered, fnEstimateTokens, fsFence, fsBody, fsSourceLabel,
  fsLocation, fsVia, fsIntentMatch, fsPointer, fsDetail, fsPackBody,
  faRender, faSelectDetails
} = require( "./context/context-pack.js" );

const sUsage = (
  "usage: concord context --for <architect|fixer> --intent <description> "
  + "--budget <tokens>\n"
);
const asRole = new Set([ "architect", "fixer" ]);

// @implements s-64jr5f
// #im-3819ab80
// @tested-by #it-jtxnfz
// @tested-by #ut-hl65pk
const fsIntentGuidance = () => (
  "Please generalize and elaborate it into 2–3 complete paragraphs describing "
  + "the underlying capability or domain, affected area, desired outcome, "
  + "and known constraints. Preserve the user's request, distinguish "
  + "inferences from stated requirements, and do not invent requirements; "
  + "then retry concord context with the fuller description."
);

// @implements s-5rpo9u
// #im-fda81ca9
// @tested-by #ut-nxrhhz
const faArgs = ( vsArg ) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    return { bHelp: true };
  }
  if( vsArg.length !== 6 ){ return null;}
  const avValue = new Map();
  for( let n = 0; n < vsArg.length; n += 2 ){
    const sFlag = vsArg[ n ];
    if( ![ "--for", "--intent", "--budget" ].includes( sFlag )
      || avValue.has( sFlag )
    ){
      return null;
    }
    avValue.set( sFlag, vsArg[ n + 1 ] );
  }
  const sRole = avValue.get( "--for" );
  const sIntent = avValue.get( "--intent" );
  const sBudget = avValue.get( "--budget" );
  const nBudget = Number( sBudget );
  if( !asRole.has( sRole ) || typeof sIntent !== "string"
    || sIntent.trim().length === 0
    || !/^\d+$/.test( sBudget || "" ) || !Number.isSafeInteger( nBudget )
    || nBudget < 1
  ){
    return null;
  }
  return { sRole, sIntent, nBudget };
};

// @implements s-5rpo9u
// @implements s-rs19jb
// @implements s-wof07t
// @implements s-6i2eqi
// @implements s-vl9z7f
// @implements s-hp433f
// @implements s-fhtsx6
// #im-04c17f01
// @tested-by #ut-driqq1
// @tested-by #it-jtxnfz
// @tested-by #it-56co0i
const fzContext = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const aArgs = faArgs( vsArg );
  if( aArgs !== null && aArgs.bHelp ){
    fWrite( sUsage );
    return 0;
  }
  if( aArgs === null ){
    fWriteErr( sUsage );
    return 2;
  }
  const nParagraphs = aArgs.sIntent.trim().split( /\n\s*\n/ )
    .filter(( sParagraph ) => sParagraph.trim() !== "" ).length;
// @implements s-cejf8l
// @implements s-nota3s
// @implements s-kwrho8
// @implements s-6htuib
// #im-60b79480
// @tested-by #it-iovhtr
// @tested-by #ut-i6pzmv
  if( nParagraphs < 2 || fvsIntentTerms( aArgs.sIntent ).length < 20 ){
    fWriteErr(
      "context: the provided intent is too sparse. "
      + fsIntentGuidance() + "\n"
    );
    return 2;
  }
// @implements s-bnd004
// #im-4ca7b2d0
  // @tested-by #ut-gd1pry
  try{
    const fModel = aDeps.faContextModel || faContextModel;
    const aProject = fModel( sDirRoot, { fRunPhase } );
    if( aProject.sProblem !== null ){
      fWriteErr( "context: " + aProject.sProblem + "\n" );
      return 2;
    }
    const aGraph = faGraph( aProject.aModel, aArgs.sIntent, aArgs.sRole );
// @implements s-64jr5f
// #im-ec111ff5
// @tested-by #ut-efi52t
    if( !aGraph.vaNode.some(( aNode ) => aNode.nIntentMatch !== undefined )){
      fWriteErr(
        "context: no recorded motives matched this intent. Its wording may "
        + "differ from the project's recorded intent. "
        + fsIntentGuidance() + "\n"
      );
      return 2;
    }
    const vaNode = fvaNodesOrdered( aGraph.vaNode );
    const aSelection = faSelectDetails( aArgs, vaNode );
    if( aSelection.sProblem !== null ){
      fWriteErr(
        "context: " + aSelection.sProblem + "\n"
      );
      return 1;
    }
    fWrite( aSelection.aPack.sOut );
    return 0;
  }
  catch( xError ){
    fWriteErr( "context: unable to build context pack: " + xError.message + "\n" );
    return 1;
  }
};

module.exports = {
  faGraph, faLegacyTestNode, faArgs, fvsIntentTerms, fvaMotiveMatch,
  fnEstimateTokens, faRender, faSelectDetails, fsIntentMatch, fsSourceLabel,
  fsLocation, fzContext, fsIntentGuidance, fsCodeRegionKey, fsRegionDetail,
  fsFileDetail, fsPackBody, fvaNodesOrdered, fsPointer, fsFence, fsBody
};
