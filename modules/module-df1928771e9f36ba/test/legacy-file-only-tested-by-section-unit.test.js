"use strict";

const { faReportSections } = require( "../scripts/diagnostic-sections.js" );
const { fvsSectionLegacyTestedBy } = faReportSections({
  fsWords: ( sText ) => sText,
  fvsLineGrouped: ( vaLine ) => vaLine
});

// @spec modules/module-df1928771e9f36ba/specs/diagnostic-test-code-coverage-sections.md
// @proves s-s5f1o3
/* {#ut-2le6mr} */ test( "reports legacy file-only tested-by relationships", () => {
  expect( fvsSectionLegacyTestedBy({
    vaLegacyTestedBy: [{
      sPath: "src/legacy.js", nLine: 2,
      nSourceStartLine: 1, nSourceEndLine: 4,
      sTestPath: "test/legacy.test.js"
    }]
  })).toEqual([
    "legacy file-only tested-by links (1):\n"
      + "  src/legacy.js:2  lines 1-3  @tested-by test/legacy.test.js"
  ]);
});
