"use strict";

const { fvaLineOfType } = require( "../scripts/specification-statements.js" );
const { faRoots, fasIdProved } = require( "../scripts/specification-roots.js" );
const { fsProblemForType } = require( "../scripts/query-id-problems.js" );
const { fsWords } = require( "../scripts/source-text-utilities.js" );
const { fvsTermForText } = require( "../scripts/query-term-analysis.js" );
const { fvaProblemForChecks } = require( "../scripts/human-check-analysis.js" );
const { asNameForType } = require( "../scripts/artifact-reference-syntax.js" );
const { faReportComposition } = require(
  "../scripts/diagnostic-report-composition.js"
);
const { faQueryReportOperations } = require(
  "../scripts/query-report-composition.js"
);
const { fnPrefixMatched } = require( "../scripts/concord-path-scope.js" );
const { fbCallCoveredBy, fsPlace } = require(
  "../scripts/artifact-model-helpers.js"
);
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
    aIndex, aReport, fnPrefixMatched, fbCallCoveredBy, fsPlace
  })
};
