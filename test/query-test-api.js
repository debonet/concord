"use strict";

const path = require( "path" );
const { faModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/relationship-index.js" );
const { faContextModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/project-relationship-context.js" );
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
const { faModelForReader } = require(
  "../modules/module-df1928771e9f36ba/project-index/scripts/project-source-assembly.js"
);
const { fvaLineOfType } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/specification-statements.js" );
const { faRoots, fasIdProved } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/specification-roots.js" );
const { fsProblemForId, fsProblemForType } = require(
  "../modules/module-df1928771e9f36ba/scripts/query-id-problems.js"
);
const { fsWords } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js" );
const { fvsTermForText } = require( "../modules/module-df1928771e9f36ba/scripts/query-term-analysis.js" );
const { fvaProblemForChecks, fbRecordCurrent } = require(
  "../modules/module-df1928771e9f36ba/project-index/scripts/human-check-analysis.js"
);
const { fsPathClean } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/artifact-target-resolution.js" );
const { asNameForType } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/artifact-reference-syntax.js" );
const { fzSidObservation } = require( "../modules/module-a8976e5bcf0afaf4/scripts/query-observation.js" );
const { fasHashForTargets } = require(
  "../modules/module-df1928771e9f36ba/scripts/query-check-target-hashes.js"
);
const { asVerdictForFlag, asVerdictReset } = require(
  "../modules/module-df1928771e9f36ba/scripts/query-state-transitions.js"
);
const { faWorklistPageRenderers } = require(
  "../modules/module-df1928771e9f36ba/scripts/worklist-page-rendering.js"
);
const { fvtSpanForText } = require(
  "../modules/module-df1928771e9f36ba/artifact-model/scripts/artifact-markdown-structure.js"
);
const { faQueryOperations } = require( "../modules/module-df1928771e9f36ba/scripts/query-operations.js" );
const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );
const fvaStmtForModel = ( aModel ) => aModel.vaMarker.filter(( aMarker ) => (
  aMarker.sId !== null
  && !aMarker.bMalformed
  && aMarker.sType === "s"
  && ( aModel.avaMarkerForId.get( aMarker.sId ) || []).length === 1
));
const fsOwnToolPath = ( sName ) => path.join(
  __dirname, "../modules/module-df1928771e9f36ba/scripts", sName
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
  fsOwnToolPath: ( sName ) => path.join( __dirname, "../modules/module-df1928771e9f36ba/scripts", sName )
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
