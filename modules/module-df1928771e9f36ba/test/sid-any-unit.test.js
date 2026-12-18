"use strict";

const { fsSidAny } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/artifact-markers.md
// @proves s-o4q3m9
/* {#ut-0y5q72} */ test( "prints the source location and type for non-statement ids", () => {
  const aPointer = {
    sType: "p", sId: "p-point1", sPath: "specs/query.md", nLine: 7
  };
  const aDefinition = {
    sType: "d", sId: "d-term01", sPath: "specs/query.md", nLine: 8
  };
  const aModel = { aLines: {
    vaTarget: [{
      aMarker: aPointer, sTarget: "s-root01", bForm: true,
      sReason: null, vsChildSpec: []
    }],
    vaDefinition: [{ aMarker: aDefinition, sTerm: "term", vaUse: [] }]
  }};

  expect( fsSidAny( aModel, aPointer )).toBe(
    "specs/query.md:7  p-point1  pointer\ns-root01  resolves\n"
  );
  expect( fsSidAny( aModel, aDefinition )).toBe(
    "specs/query.md:8  d-term01  definition\nterm: term\n"
  );
});
