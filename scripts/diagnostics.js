"use strict";

const path = require( "path" );
const aIndex = require( "./spec-map-index.js" );
const { faContextModel } = aIndex;
const { faCreateAnalysis } = require( "./spec-map-analysis.js" );
const { faAnalysis, faMapForModel } = faCreateAnalysis( aIndex );
const { faReportComposition } = require(
  "./spec-map-report-composition.js"
);
const { fsReport: fCreateReport } = require( "./spec-map-report.js" );
const aReport = faReportComposition();
const { fbClean } = aReport;
const fsReport = fCreateReport( aReport );
const { fsCompletenessLine } = require( "./spec-map-completeness.js" );
const { faRecommendations, faState } = require( "./modularization.js" );
const { faSpecificationIntegrity, sFile: sIntegrityFile } = require( "./specification-integrity.js" );

const sUsage = "usage: concord diagnostics [<spec path>]\n";

// @implements s-9zerrb
// @implements s-s01lim
// @implements s-o7qdha
// @implements s-v7eqhv
// @implements s-jrxz5t
// @implements s-vl53fd
// @implements s-6ls2oh
// @implements s-l0wfl7
// @implements s-bxs0rr
// @implements s-1fwxnq
// @implements s-vcpu9h
// @implements s-e287lm
// @implements s-sfuntg
// @implements s-e1w4a9
// @tested-by #it-rcbepc
// @tested-by #it-hwfuk6
// @tested-by #it-meszez
// @tested-by #it-frhmea
// @tested-by #it-y4bnx6
// @tested-by #it-z2s42o
// @tested-by #ut-ky884j
// @tested-by #ut-d6856n
// @tested-by #ut-3dwnep
// @tested-by #ut-xtlr56
// @tested-by #ut-dfo7dr
// @tested-by #ut-3453iz
// #im-e1079e6b
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr ) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  if( vsArg.length > 1 || ( vsArg[ 0 ] || "" ).startsWith( "--" )){
    ( fWriteErr || fWrite )( sUsage );
    return 2;
  }
  const aContext = faContextModel( sDirRoot );
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "diagnostics: " + aContext.sProblem + "\n" );
    return 2;
  }
  const fWriteReport = ( sText ) => fWrite(
    sText.replaceAll( "spec-map:", "diagnostics:" )
  );
  const { reader, aModel } = aContext;
  const sPathSpec = vsArg[ 0 ] === undefined ? undefined
    : path.relative( sDirRoot, path.resolve( sDirRoot, vsArg[ 0 ]))
      .split( path.sep ).join( "/" );
  if( sPathSpec !== undefined && !reader.fvaSpec().some(( aSpec ) => (
    aSpec.sPath.split( path.sep ).join( "/" ) === sPathSpec
  ))){
    fWrite( `diagnostics: no spec at ${vsArg[ 0 ]}\n` );
    return 2;
  }
  const aAnalysis = faAnalysis( aModel );
  const aMap = faMapForModel( aModel, aAnalysis, sPathSpec );
  const aIntegrity = faSpecificationIntegrity( sDirRoot, aModel );
  const vaIntegrityProblem = aIntegrity.sProblem === null
    ? aIntegrity.vaProblem
    : [{ sProblem: aIntegrity.sProblem }];
  const vaIntegrityVisible = sPathSpec === undefined
    ? vaIntegrityProblem
    : vaIntegrityProblem.filter(( aEntry ) => aEntry.sPath === sPathSpec
      || aEntry.sPath === undefined );
  const sIntegrity = vaIntegrityVisible.length === 0 ? ""
    : "\nSpecification integrity\n"
      + vaIntegrityVisible.map(( aEntry ) => (
        `  ${aEntry.sPath
          ? aEntry.sPath + ":" + aEntry.nLine
          : sIntegrityFile}  ${aEntry.sProblem}; run concord remap`
      )).join( "\n" ) + "\n";
  const sModularization = sPathSpec === undefined
    ? (() => {
      const aModularization = faState(
        sDirRoot, faRecommendations( aModel ), {
          aModel,
          vsIntentDir: reader.fvsDirExpanded( reader.aConfig.dirs_intents || [])
        }
      );
      return aModularization.sProblem !== null
        ? `\nOpen modularization recommendations: unavailable (${aModularization.sProblem})\n`
        : `\nOpen modularization recommendations (${aModularization.vaOpen.length})\n`
          + aModularization.vaOpen.map(( aRecommendation ) => (
            `  ${aRecommendation.id} ${aRecommendation.kind}: `
            + aRecommendation.affected_paths.join( ", " )
          )).join( "\n" ) + ( aModularization.vaOpen.length ? "\n" : "");
    })()
    : "";
  fWriteReport(
    fsReport( aMap ) + sIntegrity + sModularization
    + fsCompletenessLine( aModel, aMap, reader ) + "\n"
  );
  return ( sPathSpec === undefined || fbClean( aMap ))
    && vaIntegrityVisible.length === 0 ? 0 : 1;
};

module.exports = { fzMain, sUsage };
