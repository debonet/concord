"use strict";

const { faReportSections } = require( "../scripts/diagnostic-sections.js" );
const { fvsSectionNoTestUnit } = faReportSections({
  fsWords: ( sText ) => sText,
  fvsLineGrouped: ( vaLine ) => vaLine
});

// @spec modules/module-df1928771e9f36ba/specs/diagnostic-test-code-coverage-sections.md
// @proves s-p5s17p
/* {#ut-vvmsrs} */ test( "reports each implementation region without a unit test", () => {
  expect( fvsSectionNoTestUnit({
    vaNoTestUnit: [{
      sPath: "src/parser.js", nLine: 10,
      nSourceStartLine: 11, nSourceEndLine: 14,
      sId: "s-parser"
    }]
  })).toEqual([
    "implementation regions without a unit-test link (1):\n"
      + "  src/parser.js:10  lines 11-13  @implements s-parser"
  ]);
});
