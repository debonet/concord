"use strict";

const { fvaLineOfType } = require( "../modules/project-index/scripts/specification-statements.js" );
const { faRoots, fasIdProved } = require( "../modules/project-index/scripts/specification-roots.js" );
const { fsProblemForType } = require( "../modules/query/scripts/query-id-problems.js" );
const { fsWords } = require( "../modules/artifact-model/scripts/source-text-utilities.js" );
const { fvsTermForText } = require( "../modules/query/scripts/query-term-analysis.js" );
const { fvaProblemForChecks } = require( "../modules/project-index/scripts/human-check-analysis.js" );
const { asNameForType } = require( "../modules/artifact-model/scripts/artifact-reference-syntax.js" );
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
const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );
const fvaStmtForModel = ( aModel ) => aModel.vaMarker.filter(( aMarker ) => (
  aMarker.sId !== null
  && !aMarker.bMalformed
  && aMarker.sType === "s"
  && ( aModel.avaMarkerForId.get( aMarker.sId ) || []).length === 1
));
const aIndex = {
  fvaLineOfType, faRoots, fasIdProved, fsProblemForType, fsWords,
  fvsTermForText, fvaProblemForChecks, asNameForType, fsPosix,
  fvaStmtForModel
};

const aReport = faReportComposition();

module.exports = {
  ...aReport,
  ...faQueryReportOperations({
    aIndex, aReport, fnPrefixMatched, fbCallCoveredBy, fsPlace,
    faCheckOperations, faCrossSuiteOperations, faRootOperations,
    faSupersessionOperations, faCandidateOperations, fsLineForCall
  })
};
