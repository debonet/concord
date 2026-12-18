"use strict";

const { fvsSectionLines } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-s5f1o3
/* {#it-gwuj37} */ test( "reports a resolving file-only tested-by link with its region", () => {
  const aMap = {
    vaSupersessionBad: [], vaObsoleteSpec: [], vaDangling: [], vaUnused: [],
    vaUnderived: [], vaRuling: [], vaFollowsBad: [], vaUncited: [],
    vaNoCode: [], vaNoImplementation: [], vaStatusConflict: [],
    vaNoTestedBy: [], vaNoTestUnit: [], vaFileWide: [],
    vaLegacyTestedBy: [{
      sPath: "src/legacy.js", nLine: 2,
      nSourceStartLine: 1, nSourceEndLine: 4,
      sTestPath: "test/a.test.js"
    }],
    vaLegacyTestUnit: [], vaTestIdentityBad: [],
    vaImplementationIdentityBad: [], vaCodeRefBad: [], vaSideBad: [],
    vaProblem: []
  };

  const vsSection = fvsSectionLines( aMap );

  expect( vsSection ).toEqual(expect.arrayContaining([
    expect.stringContaining(
      "legacy file-only tested-by links (1):\n"
        + "  src/legacy.js:2  lines 1-3  @tested-by test/a.test.js"
    )
  ]));
});
