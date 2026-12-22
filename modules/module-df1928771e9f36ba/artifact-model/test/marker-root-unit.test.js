"use strict";

const { fasMarkerRoot } = require( "../scripts/specification-roots.js" );

// @proves s-95p3cr
/* {#ut-l22qpl} */ test( "collects only roots with valid conclusions and ignores duplicate conclusions", () => {
  const aRootA = { sType: "s", sId: "s-root-a" };
  const aRootB = { sType: "m", sId: "m-root-b" };
  const aRootInvalid = { sType: "s", sId: "s-root-invalid" };
  const aConclusionA = { sType: "s", sId: "s-conclusion-a" };
  const aConclusionB = { sType: "s", sId: "s-conclusion-b" };
  const aConclusionInvalid = { sType: "s", sId: "s-conclusion-invalid" };

  expect( fasMarkerRoot({
    vaList: [
      {
        sReason: null,
        aMarker: aConclusionA,
        vaRef: [{ aTarget: aRootA }]
      },
      {
        sReason: null,
        aMarker: aConclusionA,
        vaRef: [{ aTarget: aRootA }]
      },
      {
        sReason: "malformed root list",
        aMarker: aConclusionInvalid,
        vaRef: [{ aTarget: aRootInvalid }]
      }
    ],
    vaInclusion: [
      { sReason: null, aTarget: aRootB, aMarker: aConclusionB },
      { sReason: "unresolved inclusion", aTarget: null, aMarker: aConclusionInvalid }
    ]
  })).toEqual(new Set([ aRootA, aRootB ]));

  expect( fasMarkerRoot({ vaList: [], vaInclusion: [] })).toEqual(new Set());
});
