"use strict";

const { aListCodeRefBad } = require( "./spec-map-report-api.js" );
const { fsLineForCodeRef } = require( "./spec-map-report-api.js" );

// @proves s-e6klm5
// @proves s-tghouh
/* {#ut-pszq2n} */ test( "code-reference diagnostic list reports source, region, target, and reason", () => {
  const aRef = {
    sPath: "src/example.js", nLine: 9,
    nSourceStartLine: 10, nSourceEndLine: 12,
    sText: "@implements s-missing",
    sReason: "no such statement"
  };

  expect( aListCodeRefBad.nList ).toBe( 33 );
  expect( aListCodeRefBad.sKey ).toBe( "vaCodeRefBad" );
  expect( aListCodeRefBad.faPlace( aRef )).toBe( aRef );
  expect( aListCodeRefBad.fsLine( aRef )).toBe(
    "src/example.js:9  lines 10-11  @implements s-missing (no such statement)"
  );

  [
    {
      sText: "@implements s-old@0000000", sReason: "stale hash"
    },
    {
      sText: "@tested-by test/missing.test.js",
      sReason: "no such declared test file"
    },
    {
      sText: "@checks i-missing@0000000", sReason: "no such hand check"
    }
  ].forEach(( aBadRef ) => {
    expect( aListCodeRefBad.fsLine({ ...aRef, ...aBadRef })).toContain(
      aBadRef.sText + " (" + aBadRef.sReason + ")"
    );
  });
});

// @proves s-tghouh
// @proves s-d4m8y2
// @proves s-e7n2k5
// @proves s-d2n4qy
// @proves s-r3w7mp
/* {#ut-ejcmpj} */ test( "formats one malformed code reference with its source region and reason", () => {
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
