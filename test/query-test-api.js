"use strict";

const path = require( "path" );
const { faModel } = require( "../scripts/relationship-index.js" );
const { faContextModel } = require( "../scripts/project-relationship-context.js" );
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
const { faModelForReader } = require(
  "../scripts/project-source-assembly.js"
);
const { fvaLineOfType } = require( "../scripts/specification-statements.js" );
const { faRoots, fasIdProved } = require( "../scripts/specification-roots.js" );
const { fsProblemForId, fsProblemForType } = require(
  "../scripts/query-id-problems.js"
);
const { fsWords } = require( "../scripts/source-text-utilities.js" );
const { fvsTermForText } = require( "../scripts/query-term-analysis.js" );
const { fvaProblemForChecks, fbRecordCurrent } = require(
  "../scripts/human-check-analysis.js"
);
const { fsPathClean } = require( "../scripts/artifact-target-resolution.js" );
const { asNameForType } = require( "../scripts/artifact-reference-syntax.js" );
const { fzSidObservation } = require( "../scripts/query-observation.js" );
const { fasHashForTargets } = require(
  "../scripts/query-check-target-hashes.js"
);
const { asVerdictForFlag, asVerdictReset } = require(
  "../scripts/query-state-transitions.js"
);
const { faWorklistPageRenderers } = require(
  "../scripts/worklist-page-rendering.js"
);
const { fvtSpanForText } = require(
  "../scripts/artifact-markdown-structure.js"
);
const { faQueryOperations } = require( "../scripts/query-operations.js" );
const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );
const fvaStmtForModel = ( aModel ) => aModel.vaMarker.filter(( aMarker ) => (
  aMarker.sId !== null
  && !aMarker.bMalformed
  && aMarker.sType === "s"
  && ( aModel.avaMarkerForId.get( aMarker.sId ) || []).length === 1
));
const fsOwnToolPath = ( sName ) => path.join(
  __dirname, "../scripts", sName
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
  aIndex, aReport, fnPrefixMatched, fbCallCoveredBy, fsPlace
});
const aPageRenderer = faWorklistPageRenderers({
  asEntityForChar, fvtSpanForText, asWhyForReason, fsPlace,
  fasHashForTargets,
  fsOwnToolPath: ( sName ) => path.join( __dirname, "../scripts", sName )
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
