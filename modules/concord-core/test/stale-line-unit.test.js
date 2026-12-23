"use strict";

const { faDiagnosticStaleLinkFormatting } = require(
  "../scripts/diagnostic-stale-link-formatting.js"
);
const { fsLineStaleWith } = faDiagnosticStaleLinkFormatting();

// @proves s-bnd041
// @proves s-bnd009
/* {#ut-lvfz9h} */ test( "formats legacy stamped guard lines with a removal instruction", () => {
  expect( fsLineStaleWith({
    sPath: "test/sample.test.js",
    nLine: 12,
    nSourceStartLine: 13,
    nSourceEndLine: 18,
    sId: "s-a1b2c3",
    bGuard: true,
    sHash: "oldhash",
    aStmt: { sHash: "newhash" }
  }, "  specs/sample.md" )).toBe(
    "test/sample.test.js:12    lines 13-17  s-a1b2c3 guard  specs/sample.md"
      + "  legacy stamped specification link; remove the hash suffix"
  );
});
