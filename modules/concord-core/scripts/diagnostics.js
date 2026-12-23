"use strict";

const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faCreateAnalysis } = require( "./relationship-analysis.js" );
const { fbInScope } = require( "./path-scope.js" );
const { faStatements, faStatementsScoped } = require(
  "./statement-finding-analysis.js"
);
const { faUnlinkedForCalls } = require( "../../project-index/scripts/test-proof-resolution.js" );
const { faOwnership, faOwnershipScoped } = require(
  "../../project-index/scripts/test-owner-analysis.js"
);
const {
  fasIdStmtForSpec, fasPathNaming, fasPathLinking
} = require( "./test-owner-path-analysis.js" );
const { fbCompleteSpec } = require( "./specification-analysis.js" );
const { faCreateObservationAnalysis } = require(
  "../../observations/scripts/observation-analysis.js"
);
const {
  fvsKindForLines, fvaBlockForKind, fvtSpanForText, fbInSpan
} = require( "../../artifact-model/scripts/artifact-markdown-structure.js" );
const { fvnLineStart, fnLineAt, fsWords } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);
const { fsTypeLine } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );
const { faCreateLanguageRegistry } = require( "../../language-readers/scripts/language-registry.js" );
const { faObservations } = require( "../../observations/scripts/observations.js" );
const { fbLegacySpecificationLinkHashes } = require(
  "../../artifact-model/scripts/specification-link-policy.js"
);
const { faObsLists } = faCreateObservationAnalysis({
  faObservations,
  fvsKindForLines,
  fvaBlockForKind,
  fvtSpanForText,
  fbInSpan,
  fvnLineStart,
  fnLineAt,
  fsWords,
  fsTypeLine,
  fbLegacySpecificationLinkHashes,
  fvsClassForFile: faCreateLanguageRegistry({}).fvsClassForFile
});
const { faAnalysis, faMapForModel } = faCreateAnalysis({
  faOwnership,
  faStatements,
  fasIdStmtForSpec,
  fasPathNaming,
  fasPathLinking,
  faStatementsScoped,
  faOwnershipScoped,
  fbCompleteSpec,
  faUnlinkedForCalls,
  fbInScope,
  faObsLists
});
const { faReportComposition } = require(
  "./diagnostic-report-composition.js"
);
const { fsReport: fCreateReport } = require( "./diagnostic-rendering.js" );
const aReport = faReportComposition();
const { fbClean } = aReport;
const fsReport = fCreateReport( aReport );
const { fsCompletenessLine } = require( "./diagnostic-completeness.js" );
const { faSpecificationIntegrity, sFile: sIntegrityFile } = require( "./specification-integrity.js" );
const { faMotiveIntegrity, sFile: sMotiveIntegrityFile } = require( "./motive-integrity.js" );
const { fRunPhase } = require( "./command-timing.js" );

const sUsage = "usage: concord diagnostics [<spec path>]\n";

// @implements s-9zerrb
// @implements s-s01lim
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
// @implements s-mig033
// @implements s-mig034
// @implements s-ggaonb
// @implements s-f1np35
// @implements s-nudxy0
// @tested-by #it-hwfuk6
// @tested-by #it-meszez
// @tested-by #it-frhmea
// @tested-by #it-y4bnx6
// @tested-by #it-t8jrlw
// @tested-by #it-ti5uob
// @tested-by #it-jiqdyx
// @tested-by #ut-4pwc3h
// @tested-by #ut-d6856n
// @tested-by #ut-3dwnep
// @tested-by #ut-xtlr56
// @tested-by #ut-dfo7dr
// @tested-by #ut-qkfw46
// @tested-by #ut-3453iz
// @tested-by #ut-qi5i22
// @tested-by #ut-krs5h8
// @implements s-bnd005
// @implements s-bnd002
// @implements s-84263e
// @implements s-3pkw1n
// @tested-by #it-21yfl8
// @tested-by #ut-bnd002
// #im-e1079e6b
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  if( vsArg.length > 1 || ( vsArg[ 0 ] || "" ).startsWith( "--" )){
    ( fWriteErr || fWrite )( sUsage );
    return 2;
  }
  const fRunPhaseCurrent = aDeps.fRunPhase || fRunPhase;
  const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot, {
    fRunPhase: fRunPhaseCurrent
  });
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "diagnostics: " + aContext.sProblem + "\n" );
    return 2;
  }
  const fWriteReport = ( sText ) => fWrite(
    sText.replaceAll( "diagnostics:", "diagnostics:" )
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
  const aAnalysis = fRunPhaseCurrent( "analysis", () => faAnalysis( aModel ));
  const aMap = fRunPhaseCurrent( "analysis", () =>
    faMapForModel( aModel, aAnalysis, sPathSpec )
  );
  const aIntegrity = faSpecificationIntegrity( sDirRoot, aModel );
  const aMotiveIntegrity = faMotiveIntegrity( sDirRoot, aModel );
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
  const vaMotiveProblem = aMotiveIntegrity.sProblem === null
    ? aMotiveIntegrity.vaProblem
    : [{ sProblem: aMotiveIntegrity.sProblem }];
  const vaMotiveVisible = sPathSpec === undefined
    ? vaMotiveProblem
    : vaMotiveProblem.filter(( aEntry ) => aEntry.sPath === sPathSpec
      || aEntry.sPath === undefined );
  const sMotiveIntegrity = vaMotiveVisible.length === 0 ? ""
    : "\nMotive integrity\n"
      + vaMotiveVisible.map(( aEntry ) => (
        `${aEntry.sPath
          ? aEntry.sPath + ":" + aEntry.nLine
          : sMotiveIntegrityFile}  ${aEntry.sProblem}; run concord remap`
      )).join( "\n" ) + "\n";
  fWriteReport(
    fsReport( aMap ) + sIntegrity + sMotiveIntegrity
    + fsCompletenessLine( aModel, aMap, reader ) + "\n"
  );
  return ( sPathSpec === undefined || fbClean( aMap ))
    && vaIntegrityVisible.length === 0 && vaMotiveVisible.length === 0 ? 0 : 1;
};

module.exports = { fzMain, sUsage };
