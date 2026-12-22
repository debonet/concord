"use strict";

const { fsSection, fsRegion } = require(
  "./diagnostic-section-formatting.js"
);
const { faStatementReferenceSections } = require(
  "./diagnostic-statement-reference-sections.js"
);
const { faTestCodeCoverageSections } = require(
  "./diagnostic-test-code-coverage-sections.js"
);
const { faRootSections } = require( "./diagnostic-root-sections.js" );
const { faGuidanceSections } = require(
  "./diagnostic-guidance-sections.js"
);
const { faObservationSections } = require(
  "../../module-a8976e5bcf0afaf4/scripts/diagnostic-observation-sections.js"
);
const { fsLineForSide } = require( "./diagnostic-sidecar-row.js" );
const { fsSectionSideFiles } = require(
  "./diagnostic-sidecar-report-section.js"
);
const { fsLineForFence } = require(
  "./diagnostic-markdown-fence-sections.js"
);
const { faStatementSections } = require(
  "./diagnostic-statement-sections.js"
);
const { faMarkerSections } = require( "./diagnostic-marker-sections.js" );
const { fsLineForProblem, fsSectionProblem, sTitleNoCode, sTitleProblem } = require(
  "./diagnostic-interactive-problem-sections.js"
);
const { fvsSectionFileWide } = require(
  "./diagnostic-file-wide-relationship-section.js"
);
const { fvsSectionNoTestUnit } = require(
  "./diagnostic-implementation-without-unit-section.js"
);
const { fvsSectionLegacyTestedBy } = require(
  "./diagnostic-legacy-tested-by-section.js"
);
const { fvsSectionTestIdentityBad } = require(
  "./diagnostic-test-identity-section.js"
);
const { fsPlace } = require( "../artifact-model/scripts/artifact-model-helpers.js" );

const faReportSections = ( a ) => {
  const { fsWords, fvsLineGrouped } = a;
  const aReference = faStatementReferenceSections();
  const aCoverage = faTestCodeCoverageSections({
    fsLineForMarker: aReference.fsLineForMarker,
    fsLineForBad: aReference.fsLineForBad
  });
  const aRoot = faRootSections({
    fsWords,
    fvsLineGrouped,
    fsLineForBad: aReference.fsLineForBad,
    fsLineForMarker: aReference.fsLineForMarker
  });
  const aGuidance = faGuidanceSections({
    fsLineForMarker: aReference.fsLineForMarker
  });
  const aObservation = faObservationSections();
  const aStatement = faStatementSections({
    fsWords,
    fvsLineGrouped,
    aReference,
    aCoverage,
    fsLineForFence
  });
  const fvsSectionLines = faMarkerSections({
    fsLineForBad: aReference.fsLineForBad,
    fsLineForCodeRef: aReference.fsLineForCodeRef,
    fsLineForMarker: aReference.fsLineForMarker,
    fsLineForObsoleteSpec: aReference.fsLineForObsoleteSpec,
    fsLineForDangling: aReference.fsLineForDangling,
    aRoot,
    aGuidance,
    fsLineForNoCode: aCoverage.fsLineForNoCode,
    fvsSectionNoTestUnit,
    fvsSectionFileWide,
    fvsSectionLegacyTestedBy,
    aCoverage,
    fvsSectionTestIdentityBad,
    fsSectionSideFiles,
    fsSectionProblem: ( vaProblem ) => fsSectionProblem(
      vaProblem, aReference.fsLineForMarker, fsSection
    ),
    sTitleNoCode
  }).fvsSectionLines;

  return {
    faMarkerOf: ( aEntry ) => aEntry.aMarker,
    ...aReference,
    ...aCoverage,
    ...aRoot,
    ...aGuidance,
    ...aObservation,
    fsLineForFence,
    fsLineForSide,
    fsLineForProblem: ( aProblem ) => fsLineForProblem(
      aProblem, aReference.fsLineForMarker
    ),
    fsPlace,
    fsRegion,
    fsSection,
    fsSectionArch: ( vaArch ) => fsSection(
      "statements rooted in arch", aRoot.fvsLineForArch( vaArch ), vaArch.length
    ),
    fsSectionProblem: ( vaProblem ) => fsSectionProblem(
      vaProblem, aReference.fsLineForMarker, fsSection
    ),
    fsSectionSideFiles,
    fvsSectionFileWide,
    fvsSectionLegacyTestedBy,
    fvsSectionNoTestUnit,
    fvsSectionTestIdentityBad,
    fvsSectionLines,
    fvsSectionStmt: aStatement.fvsSectionStmt,
    sTitleNoCode,
    sTitleProblem,
    sTitleRuling: "rulings outside motives"
  };
};

module.exports = { faReportSections };
