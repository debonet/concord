"use strict";

const { faCreateTestProofResolution } = require(
  "../scripts/test-proof-resolution.js"
);

const { faLinkResolved } = faCreateTestProofResolution({
  faParseTest: ( aTest ) => aTest
});

// @spec specs/artifact-model.md
// @proves s-wmc3ut
// @proves s-xt2qjj
// @proves s-vhci8f
/* {#ut-y0xdm9} */ test( "interactive checks are rejected as test targets", () => {
  const aTarget = ( sType ) => faLinkResolved({
    bWell: true, bGuard: false, sPart: null, sId: "x-abc123"
  }, "test/example.test.js", {
    avaMarkerForId: new Map([[ "x-abc123", [{ sType, sId: "x-abc123" }]]]),
    avaMarkerForBody: new Map()
  }).sReason;

  expect( aTarget( "i" )).toBe(
    "names a line of type interactive check (i), which no test proves"
  );
  for( const sType of [ "m", "p", "g", "d" ] ){
    expect( aTarget( sType )).toMatch( /which no test proves/ );
  }
  expect( aTarget( "s" )).toBeNull();
});
