"use strict";

const { faDiagnosticCodeReferenceSections } = require(
  "../scripts/diagnostic-code-reference-sections.js"
);
const { fsLineForCodeRef } = faDiagnosticCodeReferenceSections();

// @proves s-tghouh
// @proves s-d4m8y2
// @proves s-e7n2k5
// @proves s-d2n4qy
// @proves s-r3w7mp
/* {#ut-ejcmpj} */ test( "formats malformed code references and dangling guidance with source region", () => {
  expect( fsLineForCodeRef({
    sPath: "src/example.js", nLine: 9,
    nSourceStartLine: 10, nSourceEndLine: 12,
    sText: "@implements s-abc123@1234567",
    sReason: "legacy stamped specification link"
  })).toBe(
    "src/example.js:9  lines 10-11  @implements s-abc123 "
      + "(legacy stamped specification link)"
  );

  expect( fsLineForCodeRef({
    sPath: "src/example.js", nLine: 9,
    nSourceStartLine: 10, nSourceEndLine: 12,
    sText: "@implements s-old001",
    sTarget: "s-old001",
    sReason: "no such statement"
  })).toBe(
    "src/example.js:9  lines 10-11  @implements s-old001 "
      + "(no such statement); inspect the original obligation, retarget only "
      + "if it applies to a current statement, or remove the unsupported relationship"
  );
});
