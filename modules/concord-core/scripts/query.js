"use strict";

const path = require( "path" );
const { faModel } = require( "../../project-index/scripts/relationship-index.js" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faReportComposition } = require( "../../concord-core/scripts/diagnostic-report-composition.js" );
const { faCheckOperations } = require( "./query-report-checks.js" );
const { faCrossSuiteOperations } = require( "./query-report-cross-suite.js" );
const { faRootOperations } = require( "./query-report-root.js" );
const { faSupersessionOperations } = require( "./query-report-supersession.js" );
const { faCandidateOperations } = require( "./query-report-candidates.js" );
const { fsLineForCall } = require( "./query-report-test-calls.js" );
const { faQueryReportOperations } = require( "./query-report-composition.js" );
const { fnPrefixMatched } = require( "../../project-index/scripts/concord-path-scope.js" );
const { fbCallCoveredBy, fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const { faModelForReader } = require( "../../project-index/scripts/project-source-assembly.js" );
const { fvaLineOfType } = require( "../../project-index/scripts/specification-statements.js" );
const { faRoots, fasIdProved } = require( "../../project-index/scripts/specification-roots.js" );
const { fsTypeLine, asNameForType } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );
const { fbLegacySpecificationLinkHashes } = require( "../../artifact-model/scripts/specification-link-policy.js" );
const { fvaProblemForChecks, fbRecordCurrent } = require( "../../project-index/scripts/human-check-analysis.js" );
const { fsPathClean } = require( "../../project-index/scripts/artifact-target-resolution.js" );
const {
  fsWords, fvnLineStart, fnLineAt
} = require( "../../artifact-model/scripts/source-text-utilities.js" );
const { fvsTermForText } = require( "../../query/scripts/query-term-analysis.js" );
const { fsProblemForId, fsProblemForType } = require( "../../query/scripts/query-id-problems.js" );
const { fzSidObservation } = require( "../../observations/scripts/query-observation.js" );
const { fasHashForTargets } = require( "../../query/scripts/query-check-target-hashes.js" );
const { asVerdictForFlag, asVerdictReset } = require( "../../query/scripts/query-state-transitions.js" );
const {
  asEntityForChar, asWhyForReason, faWorklistPageRenderers
} = require( "./worklist-page-rendering.js" );
const {
  fvsKindForLines, fvaBlockForKind, fvtSpanForText, fbInSpan
} = require( "../../artifact-model/scripts/artifact-markdown-structure.js" );
const { faCreateLanguageRegistry } = require( "../../language-readers/scripts/language-registry.js" );
const { faQueryOperations } = require( "./query-operations.js" );
const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );
const fvaStmtForModel = ( aModel ) => aModel.vaMarker.filter(( aMarker ) => (
  aMarker.sId !== null
  && !aMarker.bMalformed
  && aMarker.sType === "s"
  && ( aModel.avaMarkerForId.get( aMarker.sId ) || []).length === 1
));
const fsOwnToolPath = ( sName ) => path.join( __dirname, sName );
const aReport = faReportComposition();
const aQueryIndex = {
  faModel,
  faModelForReader,
  fsPosix,
  fsProblemForId,
  fsProblemForType,
  fsWords,
  fvsTermForText,
  fvaLineOfType,
  fvaStmtForModel,
  fvaProblemForChecks,
  faRoots,
  fasIdProved,
  aObservationAnalysis: {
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
  },
  asNameForType,
  fzSidObservation
};
const aQueryReport = faQueryReportOperations({
  aIndex: aQueryIndex,
  aReport,
  fnPrefixMatched,
  fbCallCoveredBy,
  fsPlace,
  faCheckOperations,
  faCrossSuiteOperations,
  faRootOperations,
  faSupersessionOperations,
  faCandidateOperations,
  fsLineForCall
});
const aPageRenderer = faWorklistPageRenderers({
  asEntityForChar,
  fvtSpanForText,
  asWhyForReason,
  fsPlace,
  fasHashForTargets,
  fsOwnToolPath
});
const { fzQuery, fzList, fzArch, fzRecord, fzAnswers, fzWorklist } =
  faQueryOperations({
    ...aQueryIndex,
    ...aReport,
    ...aQueryReport,
    fsPathClean,
    fasHashForTargets,
    asVerdictForFlag,
    asVerdictReset,
    fbRecordCurrent,
    fsPageForChecks: aPageRenderer.fsPageForChecks,
    fsOwnToolPath
  });

const sUsage = "usage: concord query --hash|--sid|--candidates|--root <id> "
  + "| --supersession <m-id> | --hashes | --cross-suite | --probes "
  + "| --interactive | --guidance [--for <label>] "
  + "| --pass|--fail|--unable <id> [--note <text>] | --reopen <id> "
  + "| --worklist <path> [--work <file>] | --answers <file>\n";
const asQuery = new Set([
  "--hash", "--sid", "--candidates", "--root", "--supersession"
]);
const asList = new Set([
  "--hashes", "--cross-suite", "--probes", "--interactive", "--guidance"
]);
const asVerdict = new Set([ "--pass", "--fail", "--unable", "--reopen" ]);
const asNoteVerdict = new Set([ "--pass", "--fail", "--unable" ]);

// @implements s-f4i8dl
// @implements s-zge4f6
// @tested-by #ut-7whwg4
// @tested-by #ut-7mepeo
// #im-551f99e7
const fbArgsValid = ( vsArg ) => {
  const sFlag = vsArg[ 0 ];
  if( asQuery.has( sFlag )){
    return vsArg.length === 2 && vsArg[ 1 ] !== "";
  }
  if( asList.has( sFlag )){
    return sFlag === "--guidance"
      ? vsArg.length === 1 || (
        vsArg.length === 3 && vsArg[ 1 ] === "--for" && vsArg[ 2 ] !== ""
      )
      : vsArg.length === 1;
  }
  if( asVerdict.has( sFlag )){
    return vsArg.length === 2 || (
      asNoteVerdict.has( sFlag ) && vsArg.length === 4
        && vsArg[ 2 ] === "--note"
    );
  }
  if( sFlag === "--answers" ){ return vsArg.length === 2;}
  if( sFlag === "--worklist" ){
    return vsArg.length === 2 || (
      vsArg.length === 4 && vsArg[ 2 ] === "--work"
    );
  }
  return false;
};

// @implements s-f4i8dl
// @implements s-hbugc9
// @implements s-9xh4or
// @implements s-yajaf7
// @implements s-bj7aw1
// @implements s-mv1cre
// @implements s-bnd004
// @implements s-7qhptx
// @implements s-futppm
// @implements s-hd60nn
// @implements s-zge4f6
// @tested-by #ut-du92jf
// @tested-by #ut-q610zp
// @tested-by #ut-1r6ms1
// @tested-by #ut-i3xvmr
// @tested-by #ut-lwcf6b
// @tested-by #ut-72i9qk
// @tested-by #ut-qv9m2a
// #im-1e7e92f2
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  if( !fbArgsValid( vsArg )){
    ( fWriteErr || fWrite )( sUsage );
    return 2;
  }
  const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot );
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "query: " + aContext.sProblem + "\n" );
    return 2;
  }
  const { reader } = aContext;
  const sFlag = vsArg[ 0 ];
  if( asVerdict.has( sFlag )){
    return ( aDeps.fzRecord || fzRecord )( reader, vsArg, fWriteErr || fWrite );
  }
  if( sFlag === "--answers" ){
    return ( aDeps.fzAnswers || fzAnswers )(
      reader, vsArg[ 1 ], fWrite, fWriteErr || fWrite
    );
  }
  if( sFlag === "--worklist" ){
    return ( aDeps.fzWorklist || fzWorklist )(
      reader, vsArg, fWrite, fWriteErr || fWrite
    );
  }
  if( asList.has( sFlag )){
    return ( aDeps.fzList || fzList )( reader, vsArg, fWrite );
  }
  if( sFlag === "--root" && vsArg[ 1 ] === "arch" ){
    return ( aDeps.fzArch || fzArch )( reader, fWrite );
  }
  return ( aDeps.fzQuery || fzQuery )(
    reader, vsArg, fWrite, fWriteErr || fWrite
  );
};

module.exports = { fzMain, fbArgsValid, sUsage, faModelForReader };
