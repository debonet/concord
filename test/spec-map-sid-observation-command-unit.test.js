"use strict";

const { fzSidObservation } = require( "../scripts/spec-map-index.js" );

// @proves s-hj6k2p
/* {#ut-19yx4c} */ test( "writes one selected observation result and returns success", () => {
  const reader = {
    sDirRoot: ".",
    fvaSpec: () => [],
    fvaTest: () => [],
    faFilesRead: () => ({ vaGuided: [], vaCiter: [], vaSideBad: [] }),
    fvaRecord: () => [],
    fbExists: () => false,
    faObservationInput: () => ({
      sPathObs: "observations.md",
      sTextObs: "# Observations\n\n## {#o-ab1234} Entry title\n",
      vaRules: [],
      vaCode: []
    })
  };
  let sOut = "";
  let sErr = "";

  const cExit = fzSidObservation(
    reader, "o-ab1234",
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; }
  );

  expect( cExit ).toBe( 0 );
  expect( sOut ).toBe( [
    "observations.md:3  o-ab1234  Entry title",
    "status: open",
    ""
  ].join( "\n" ));
  expect( sErr ).toBe( "" );
});
