"use strict";

const { fvaEditForSpec } = require( "../scripts/specification-remapping.js" );

// @proves s-41v1mp
/* {#ut-j5fa8k} */ test( "changes the marker id while preserving its other parts", () => {
  const aMarker = {
    sIdPart: "m-?pending", sTargets: "p-ref,arch", sList: null,
    sParts: "web", sSurface: "browser", bViaEarly: false,
    sFor: "main", sVia: "prompt", bProbe: true,
    bNotImplemented: true
  };
  const aRootsForMarker = {
    nArch: 1,
    vaRef: [{
      sRef: "m-root@1234567", sId: "m-root", sStamp: null,
      sIdRetyped: null,
      sLabel: null, aTarget: { sType: "m", sHash: "1234567" }
    }]
  };
  const aModel = { aLines: { vaTarget: [] }};
  const aRoots = { alistForMarker: new Map([[ aMarker, aRootsForMarker ]]) };
  const aEdit = fvaEditForSpec(
    aModel, [ aMarker ], aRoots, new Map([[ aMarker, "m-abc123" ]])
  )[ 0 ];

  expect( aEdit.sToken ).toBe(
    "{#m-abc123 <m-root,arch >p-ref,arch parts=web"
      + " surface=browser for=main via=prompt probe not-yet-implemented}"
  );
  const aPlainMarker = {
    sIdPart: "s-?pending", sTargets: null, sList: null,
    sParts: null, sSurface: null, bViaEarly: false,
    sFor: null, sVia: null, bProbe: false, bNotImplemented: false
  };
  const aPlainEdit = fvaEditForSpec(
    aModel,
    [ aPlainMarker ],
    { alistForMarker: new Map([[ aPlainMarker, undefined ]]) },
    new Map([[ aPlainMarker, "s-abc123" ]])
  )[ 0 ];
  expect( aPlainEdit.sToken ).toBe( "{#s-abc123}" );
});
