// @spec specs/artifact-markers.md
// @spec modules/module-df1928771e9f36ba/specs/test-source-parser.md
"use strict";

const { faTestSourceParser } = require( "../scripts/test-source-parser.js" );

const { fvaTestIdentityMarker } = faTestSourceParser({
  ftMaskForPath: () => [],
  fvnLineStart: () => [],
  faLanguageForPath: ( sPath ) => ({
    ftComments: ({ sText }) => [
      Array.from( sText.matchAll( /\/\//g ), ( aMatch ) => aMatch.index ),
      Array.from( sText.matchAll( /\/\*/g ), ( aMatch ) => aMatch.index )
    ]
  }),
  fnLineAt: () => 0,
  aFormLink: {},
  aFormGuard: {},
  aFormImplements: {},
  fvaRegionScope: ( vaRef ) => vaRef,
  reRunLine: /./,
  reOwnerText: /./,
  reOwnerLine: /./,
  reLinkPart: /./,
  vtKindMisplacedInTest: [],
  fsPosix: ( sPath ) => sPath
});

const fvaMarkers = ( sText, vaOverlayDirective = [] ) => {
  const aSource = {
    sPath: "test/identity.test.js",
    sText,
    sMasked: " ".repeat( sText.length )
  };
  return fvaTestIdentityMarker( aSource, { vaOverlayDirective });
};

// @proves s-y79rfg
// @proves s-yq1da9
// @proves s-0gndvz
// @proves s-840lj0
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
    sPath: aMarker.sPath,
    sKind: aMarker.sKind,
    bLegacy: aMarker.bLegacy,
    bWell: aMarker.bWell
  }))).toEqual([
    { sId: "ut-abc123", sPath: "test/identity.test.js", sKind: "unit", bLegacy: false, bWell: true },
    { sId: "it-def456", sPath: "test/identity.test.js", sKind: "integration", bLegacy: false, bWell: true },
    { sId: "t-ghi789", sPath: "test/identity.test.js", sKind: null, bLegacy: true, bWell: true },
    { sId: "t-jkl012", sPath: "test/identity.test.js", sKind: "unit", bLegacy: true, bWell: true },
    { sId: "t-mno345", sPath: "test/identity.test.js", sKind: "integration", bLegacy: true, bWell: true },
    { sId: "t-pqr678", sPath: "test/identity.test.js", sKind: null, bLegacy: true, bWell: false },
    { sId: "ut-ABC123", sPath: "test/identity.test.js", sKind: "unit", bLegacy: false, bWell: false },
    { sId: "ut-vwx234", sPath: "test/identity.test.js", sKind: "unit", bLegacy: false, bWell: false }
  ]);

  const vaSidecar = fvaMarkers( "test( 'sidecar', () => {} );", [
    { sText: "{#ut-zab890}", nVirtualLine: 4 },
    { sText: "{#t-bcd901 kind=unit}", nVirtualLine: 8 }
  ]);
  expect( vaSidecar.map(( aMarker ) => ({
    sId: aMarker.sId,
    sPath: aMarker.sPath,
    sKind: aMarker.sKind,
    bLegacy: aMarker.bLegacy,
    bWell: aMarker.bWell,
    bSide: aMarker.bSide,
    nLine: aMarker.nLine
  }))).toEqual([
    { sId: "ut-zab890", sPath: "test/identity.test.js", sKind: "unit", bLegacy: false,
      bWell: true, bSide: true, nLine: 4 },
    { sId: "t-bcd901", sPath: "test/identity.test.js", sKind: "unit", bLegacy: true,
      bWell: true, bSide: true, nLine: 8 }
  ]);
});
