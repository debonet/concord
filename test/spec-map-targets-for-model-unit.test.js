"use strict";

const {
  faIndexForMarkers, faParseSpec, fvaTargetForModel
} = require( "../scripts/spec-map-index.js" );

// @proves s-7h4j0s
/* {#ut-83o43h} */ test( "target model expands only well formed pointer lists in order", () => {
  const aSpec = faParseSpec({
    sPath: "specs/example.md",
    sText: [
      "# Example", "",
      "* {#s-aaaaaa} First rule.",
      "* {#s-bbbbbb} Second rule.",
      "* {#p-cccccc >s-aaaaaa,s-bbbbbb} Both rules.",
      "* {#p-dddddd} Missing target list."
    ].join( "\n" )
  });
  const aModel = {
    vaMarker: aSpec.vaMarker,
    ...faIndexForMarkers( aSpec.vaMarker )
  };

  const vaTarget = fvaTargetForModel( aModel, {} );
  expect( vaTarget.map(( aTarget ) => aTarget.sTarget )).toEqual([
    "s-aaaaaa", "s-bbbbbb"
  ]);
  expect( vaTarget.every(( aTarget ) => aTarget.sReason === null )).toBe( true );
  expect( vaTarget[ 0 ].aMarker.sId ).toBe( "p-cccccc" );
  expect( vaTarget[ 1 ].aMarker.sId ).toBe( "p-cccccc" );
});
