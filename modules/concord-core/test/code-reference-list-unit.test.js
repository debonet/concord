"use strict";

const { aListCodeRefBad } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-e6klm5
// @proves s-bnd068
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
