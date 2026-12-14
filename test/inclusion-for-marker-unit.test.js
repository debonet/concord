"use strict";

const { fvaInclusionForMarker } = require( "../scripts/specification-roots.js" );

// @proves s-13qcjo
// @proves s-6p3k8a
/* {#ut-iml4nk} */ test( "resolves each marker inclusion and rejects one already named as a root", () => {
  const aTarget = { sId: "s-target", sType: "s" };
  const aMarker = {
    sId: "s-parent", sType: "s",
    vaInclusion: [
      {
        sWritten: "{s-target}",
        aRef: { sId: "s-target", sType: "s", sLabel: null }
      }
    ]
  };
  const aCtx = {
    avaMarkerForId: new Map([[ aTarget.sId, [ aTarget ] ]]),
    avaMarkerForBody: new Map([[ "target", [ aTarget ] ]]),
    avaMarkerForLabel: new Map()
  };

  expect( fvaInclusionForMarker( aMarker, aCtx )).toMatchObject([
    { aMarker, aTarget, sReason: null, bIdAbsent: false }
  ]);
  expect( fvaInclusionForMarker( aMarker, aCtx, {
    vaRef: [{ aTarget }]
  })).toMatchObject([
    {
      aMarker,
      aTarget: null,
      sReason: "names a line its root list also names",
      bIdAbsent: false
    }
  ]);
});
