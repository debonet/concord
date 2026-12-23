"use strict";

const { faDiagnosticCodeReferenceSections } = require(
  "../scripts/diagnostic-code-reference-sections.js"
);
const { fsLineForCodeRef } = faDiagnosticCodeReferenceSections();

// @proves s-bnd068
/* {#ut-ejcmpj} */ test( "formats malformed code references with their source region", () => {
  expect( fsLineForCodeRef({
    sPath: "src/example.js", nLine: 9,
    nSourceStartLine: 10, nSourceEndLine: 12,
    sText: "@implements s-abc123@1234567",
    sReason: "legacy stamped specification link"
  })).toBe(
    "src/example.js:9  lines 10-11  @implements s-abc123 "
      + "(legacy stamped specification link)"
  );
});

// @proves s-d2n4qy
// @proves s-r3w7mp
// @proves s-d4m8y2
// @proves s-e7n2k5
// @proves s-tghouh
/* {#ut-2w7km9} */ test( "formats missing spec references with retargeting guidance", () => {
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

// @proves s-16fklq
/* {#ut-f10c9a} */ test( "post-migration stamped specification references render as malformed syntax", () => {
  const sLine = fsLineForCodeRef({
    sPath: "src/example.js", nLine: 4,
    nSourceStartLine: 5, nSourceEndLine: 8,
    sText: "@implements s-abc123@1234567",
    sReason: "malformed legacy syntax"
  });
  expect( sLine ).toContain( "malformed legacy syntax" );
  expect( sLine ).not.toContain( "stale" );
});
