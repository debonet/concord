"use strict";

const { faResolvedForCodeRef } = require(
  "../scripts/implementation-reference-resolution.js"
);
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );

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
    avaMarkerForId: new Map([[ "s-aaaaaa", [ aStatement ] ]]),
    avaMarkerForBody: new Map()
  };

  expect( faResolvedForCodeRef( aModel, {
    sTarget: "s-aaaaaa",
    sStamp: "0000000",
    bWell: true,
    bMisplaced: false,
    bEmptySourceRegion: false
  })).toMatchObject({
    sReason: "stale hash",
    sId: null
  });
});
