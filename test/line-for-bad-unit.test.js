"use strict";

const { faDiagnosticMarkerDanglingSections } = require(
  "../scripts/diagnostic-marker-dangling-sections.js"
);
const { fsLineForBad } = faDiagnosticMarkerDanglingSections();

// @proves s-n10cb0
// @proves s-ctbylk
// @proves s-d2n4qy
// @proves s-l8v5cx
// @proves s-r3w7mp
/* {#ut-3uf5g1} */ test( "renders malformed, duplicate and guard diagnostics with their locations", () => {
  expect( fsLineForBad({
    sPath: "specs/a.md",
    nLine: 3,
    sText: "{#x-abc123} Rule.",
    sReason: "malformed marker",
    bGuard: false
  })).toBe( "specs/a.md:3  {#x-abc123} Rule.  (malformed marker)" );

  expect( fsLineForBad({
    sPath: "specs/a.md",
    nLine: 7,
    nSourceStartLine: 7,
    nSourceEndLine: 8,
    sText: "{#s-abc123} Rule.",
    sReason: "duplicate id",
    bGuard: false
  })).toBe( "specs/a.md:7  lines 7-7  {#s-abc123} Rule.  (duplicate id)" );

  expect( fsLineForBad({
    sPath: "test/a.test.js",
    nLine: 12,
    nSourceStartLine: 13,
    nSourceEndLine: 18,
    sText: "s-abc123",
    sReason: "stale hash",
    bGuard: true
  })).toBe( "test/a.test.js:12  lines 13-17  s-abc123  guard (stale hash)" );

  expect( fsLineForBad({
    sPath: "test/a.test.js",
    nLine: 21,
    sText: "// @proves s-old001",
    sReason: "no such statement",
    sId: "s-old001",
    bGuard: false
  })).toBe(
    "test/a.test.js:21  // @proves s-old001  (no such statement)"
      + "; inspect the original obligation, retarget only if it applies to a "
      + "current statement, or remove the unsupported relationship"
  );
});
