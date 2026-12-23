"use strict";

const { faReportSections } = require( "../scripts/diagnostic-sections.js" );
const { fvsSectionFileWide } = faReportSections({
  fsWords: ( sText ) => sText,
  fvsLineGrouped: ( vaLine ) => vaLine
});

// @spec specs/concord-process.md
// @proves s-ykjtns
/* {#ut-9x6k1y} */ test( "renders file-wide relationships retained for diagnostics", () => {
  expect( fvsSectionFileWide({
    vaFileWide: [{
      sPath: "site/CNAME", nLine: 2,
      nSourceStartLine: 1, nSourceEndLine: 2,
      sKind: "implements", sTarget: "s-example"
    }]
  })).toEqual([
    "file-wide code relationships (1):\n"
      + "  site/CNAME:2  lines 1-1  @implements s-example"
  ]);
});
