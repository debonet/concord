"use strict";

const { fvaLineOfType } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/specification-statements.js" );
const { faRoots, fasIdProved } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/specification-roots.js" );
const { fsProblemForType } = require( "../modules/module-df1928771e9f36ba/scripts/query-id-problems.js" );
const { fsWords } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js" );
const { fvsTermForText } = require( "../modules/module-df1928771e9f36ba/scripts/query-term-analysis.js" );
const { fvaProblemForChecks } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/human-check-analysis.js" );
const { asNameForType } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/artifact-reference-syntax.js" );
const { faReportComposition } = require(
  "../modules/module-df1928771e9f36ba/scripts/diagnostic-report-composition.js"
);
const { faQueryReportOperations } = require(
  "../modules/module-df1928771e9f36ba/scripts/query-report-composition.js"
);
const { fnPrefixMatched } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/concord-path-scope.js" );
const { fbCallCoveredBy, fsPlace } = require(
  "../modules/module-df1928771e9f36ba/artifact-model/scripts/artifact-model-helpers.js"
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
