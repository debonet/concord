"use strict";

const {
  fvaCodeReferenceResolved, fsHashForText
} = require( "../scripts/spec-map-index.js" );

// @proves s-271vlg
/* {#ut-e4e2wq} */ test( "marks an implementation reference stale for a derived statement with a changed hash", () => {
  const sCurrentText = "The parent requirement has changed and applies to the web.";
  const aStatement = {
    sId: "s-aaaaaa",
    sType: "s",
    sHash: fsHashForText( sCurrentText ),
    vaInclusion: [{ sId: "s-parent" }]
  };
  const aModel = {
    vaCode: [{
      sPath: "src/example.js",
      sText: [
        "// @implements s-aaaaaa@0000000",
        "const implementation = true;"
      ].join( "\n" )
    }],
    vaTestParsed: [],
    avaMarkerForId: new Map([[ "s-aaaaaa", [ aStatement ] ]]),
    avaMarkerForBody: new Map()
  };

  expect( fvaCodeReferenceResolved( aModel )).toMatchObject([{
    sKind: "implements",
    sReason: "stale hash",
    sId: null
  }]);
});
