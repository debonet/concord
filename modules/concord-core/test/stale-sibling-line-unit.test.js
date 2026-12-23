"use strict";

const { faDiagnosticStaleSiblingSections } = require(
  "../scripts/diagnostic-stale-sibling-sections.js"
);
const { fsLineStaleSibling } = faDiagnosticStaleSiblingSections();

// @spec specs/artifact-model.md
// @proves s-5vv5ht
/* {#ut-ypq3jz} */ test( "formats legacy stamped sibling links with their target spec", () => {
  const aLink = {
    sPath: "test/example.test.js",
    nLine: 4,
    nSourceStartLine: 5,
    nSourceEndLine: 7,
    sId: "s-other1",
    sHash: "1234567",
    aStmt: { sPath: "specs/other.md", sHash: "abcdef0" }
  };

  expect( fsLineStaleSibling( aLink )).toBe(
    "test/example.test.js:4    lines 5-6  s-other1  specs/other.md  "
      + "legacy stamped specification link; remove the hash suffix"
  );
});
