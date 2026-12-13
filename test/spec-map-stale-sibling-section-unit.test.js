"use strict";

const { fvsSectionStaleSibling } = require(
  "../scripts/spec-map-report-sections.js"
).faReportSections({ fsWords: ( s ) => s, fvsLineGrouped: ( va ) => va });

// @spec specs/spec-map.md
// @proves s-5vv5ht
/* {#ut-pphvbr} */ test( "scoped runs format stale links to statements in other specs", () => {
  const aLink = {
    sPath: "test/example.test.js",
    nLine: 4,
    nSourceStartLine: 5,
    nSourceEndLine: 7,
    sId: "s-other1",
    sHash: "1234567",
    bGuard: false,
    aStmt: { sPath: "specs/other.md", sHash: "abcdef0" }
  };

  expect( fvsSectionStaleSibling({
    bScoped: true,
    vaStaleSibling: [ aLink ]
  })).toEqual([
    "other specs' stale links in this spec's test files (1):\n"
      + "  test/example.test.js:4    lines 5-6  s-other1  specs/other.md  "
      + "legacy stamped specification link; remove the hash suffix"
  ]);
  expect( fvsSectionStaleSibling({
    bScoped: false,
    vaStaleSibling: [ aLink ]
  })).toEqual( [] );
});
