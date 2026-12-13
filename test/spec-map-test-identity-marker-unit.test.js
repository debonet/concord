// @spec specs/spec-map-line-types.md
"use strict";

const {
  faSourceForText, fvaTestIdentityMarker
} = require( "../scripts/spec-map-index.js" );

const fvaMarkers = ( sText, vaOverlayDirective = [] ) => {
  const aSource = faSourceForText( sText, "test/identity.test.js", true );
  return fvaTestIdentityMarker( aSource, { vaOverlayDirective });
};

// @proves s-ai27le
// @proves s-y79rfg
// @proves s-yq1da9
// @proves s-0gndvz
/* {#ut-qp0yfk} */ test( "parses current, legacy, malformed, and sidecar test identity markers", () => {
  const vaMarker = fvaMarkers([
    '/* {#ut-abc123} */ test( "unit", () => {} );',
    "// {#it-def456}",
    "// {#t-ghi789}",
    "// {#t-jkl012 kind=unit}",
    "// {#t-mno345 kind=integration}",
    "// {#t-pqr678 kind=unit kind=integration}",
    "// {#ut-ABC123}",
    "// {#ut-vwx234",
    'const text = "{#ut-yza567}";'
  ].join( "\n" ));

  expect( vaMarker.map(( aMarker ) => ({
    sId: aMarker.sId,
    sKind: aMarker.sKind,
    bLegacy: aMarker.bLegacy,
    bWell: aMarker.bWell
  }))).toEqual([
    { sId: "ut-abc123", sKind: "unit", bLegacy: false, bWell: true },
    { sId: "it-def456", sKind: "integration", bLegacy: false, bWell: true },
    { sId: "t-ghi789", sKind: null, bLegacy: true, bWell: true },
    { sId: "t-jkl012", sKind: "unit", bLegacy: true, bWell: true },
    { sId: "t-mno345", sKind: "integration", bLegacy: true, bWell: true },
    { sId: "t-pqr678", sKind: null, bLegacy: true, bWell: false },
    { sId: "ut-ABC123", sKind: "unit", bLegacy: false, bWell: false },
    { sId: "ut-vwx234", sKind: "unit", bLegacy: false, bWell: false }
  ]);

  const vaSidecar = fvaMarkers( "test( 'sidecar', () => {} );", [
    { sText: "{#ut-zab890}", nVirtualLine: 4 },
    { sText: "{#t-bcd901 kind=unit}", nVirtualLine: 8 }
  ]);
  expect( vaSidecar.map(( aMarker ) => ({
    sId: aMarker.sId,
    sKind: aMarker.sKind,
    bLegacy: aMarker.bLegacy,
    bWell: aMarker.bWell,
    bSide: aMarker.bSide,
    nLine: aMarker.nLine
  }))).toEqual([
    { sId: "ut-zab890", sKind: "unit", bLegacy: false,
      bWell: true, bSide: true, nLine: 4 },
    { sId: "t-bcd901", sKind: "unit", bLegacy: true,
      bWell: true, bSide: true, nLine: 8 }
  ]);
});
