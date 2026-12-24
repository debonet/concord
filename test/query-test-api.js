"use strict";

const path = require( "path" );
const { faModel } = require( "../modules/project-index/scripts/relationship-index.js" );
const { faContextModel } = require( "../modules/project-index/scripts/project-relationship-context.js" );
const { faReportComposition } = require( "../modules/concord-core/scripts/diagnostic-report-composition.js" );
const { faQueryReportOperations } = require( "../modules/concord-core/scripts/query-report-composition.js" );
const { faCheckOperations } = require( "../modules/concord-core/scripts/query-report-checks.js" );
const { faCrossSuiteOperations } = require( "../modules/concord-core/scripts/query-report-cross-suite.js" );
const { faRootOperations } = require( "../modules/concord-core/scripts/query-report-root.js" );
const { faCandidateOperations } = require( "../modules/concord-core/scripts/query-report-candidates.js" );
const { faSupersessionOperations } = require( "../modules/concord-core/scripts/query-report-supersession.js" );
const { fsLineForCall } = require( "../modules/concord-core/scripts/query-report-test-calls.js" );
const { fnPrefixMatched } = require( "../modules/project-index/scripts/concord-path-scope.js" );
const { fbCallCoveredBy, fsPlace } = require( "../modules/artifact-model/scripts/artifact-model-helpers.js" );
const { faModelForReader } = require( "../modules/project-index/scripts/project-source-assembly.js" );
const { fvaLineOfType } = require( "../modules/project-index/scripts/specification-statements.js" );
const { faRoots, fasIdProved } = require( "../modules/project-index/scripts/specification-roots.js" );
const { fsProblemForId, fsProblemForType } = require( "../modules/query/scripts/query-id-problems.js" );
const { fsWords } = require( "../modules/artifact-model/scripts/source-text-utilities.js" );
const { fvsTermForText } = require( "../modules/query/scripts/query-term-analysis.js" );
const { fvaProblemForChecks, fbRecordCurrent } = require( "../modules/project-index/scripts/human-check-analysis.js" );
const { fsPathClean } = require( "../modules/project-index/scripts/artifact-target-resolution.js" );
const { asNameForType } = require( "../modules/artifact-model/scripts/artifact-reference-syntax.js" );
const { fzSidObservation } = require( "../modules/observations/scripts/query-observation.js" );
const { fasHashForTargets } = require( "../modules/query/scripts/query-check-target-hashes.js" );
const { asVerdictForFlag, asVerdictReset } = require( "../modules/query/scripts/query-state-transitions.js" );
const { faWorklistPageRenderers } = require( "../modules/concord-core/scripts/worklist-page-rendering.js" );
const { fvtSpanForText } = require( "../modules/artifact-model/scripts/artifact-markdown-structure.js" );
const { faQueryOperations } = require( "../modules/concord-core/scripts/query-operations.js" );
const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );
const fvaStmtForModel = ( aModel ) => aModel.vaMarker.filter(( aMarker ) => (
  aMarker.sId !== null
  && !aMarker.bMalformed
  && aMarker.sType === "s"
  && ( aModel.avaMarkerForId.get( aMarker.sId ) || []).length === 1
));
const fsOwnToolPath = ( sName ) => path.join(
  __dirname, "../modules/concord-core/scripts", sName
);
const asEntityForChar = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
};
const asWhyForReason = {
  reworded: "Reworded since its pass on ",
  code: "The code it checks changed since its pass on "
};
const aIndex = {
  faModel, faModelForReader, fsPosix, fsProblemForId, fsProblemForType,
  fsWords, fvsTermForText, fvaLineOfType, fvaStmtForModel,
  fvaProblemForChecks, faRoots, fasIdProved, asNameForType, fzSidObservation
};
const aReport = faReportComposition();
const aQueryReport = faQueryReportOperations({
  aIndex, aReport, fnPrefixMatched, fbCallCoveredBy, fsPlace,
  faCheckOperations, faCrossSuiteOperations, faRootOperations,
  faSupersessionOperations, faCandidateOperations, fsLineForCall
});
const aPageRenderer = faWorklistPageRenderers({
  asEntityForChar, fvtSpanForText, asWhyForReason, fsPlace,
  fasHashForTargets,
  fsOwnToolPath: ( sName ) => path.join( __dirname, "../modules/concord-core/scripts", sName )
});
const aQuery = faQueryOperations({
  ...aIndex, ...aReport, ...aQueryReport,
  fsPathClean, fasHashForTargets, asVerdictForFlag, asVerdictReset,
  fbRecordCurrent,
  fsPageForChecks: aPageRenderer.fsPageForChecks,
  fsOwnToolPath
});

module.exports = {
  faContextModel,
  faModel,
  faModelForReader,
  ...aReport,
  ...aQueryReport,
  ...aPageRenderer,
  ...aQuery
};
