"use strict";

const { faImplementationReferenceParsing } = require(
  "../scripts/implementation-reference-parsing.js"
);
const { fvaRegionScope } = require( "../scripts/implementation-region-index.js" );

// @proves s-22a0wo
// @proves s-v7ww36
// @proves s-473kbr
/* {#ut-jp70wa} */ test( "classifies valid, malformed, and misplaced sidecar directives", () => {
  const { fvaCodeReferenceForFile } = faImplementationReferenceParsing({
    faLanguageForPath: () => null,
    fvaRegionScope,
    fsPosix: ( sPath ) => sPath.replace( /\\/g, "/" )
  });
  const vaLine = fvaCodeReferenceForFile({
    sPath: "assets/data.json",
    sPathSidecar: "assets/data.json.concord",
    bSide: true,
    sText: "first\nsecond\n@checks i-abc123@abcdef1\n"
      + "@checks malformed\n@proves s-abc123@abcdef1\nlast\n",
    vnLineMap: [ 1, 2, null, null, null, 3 ],
    vaOverlayDirective: [
      { sText: "@checks i-abc123@abcdef1", nSidecarLine: 4, nVirtualLine: 3 },
      { sText: "@checks malformed", nSidecarLine: 5, nVirtualLine: 4 },
      { sText: "@proves s-abc123@abcdef1", nSidecarLine: 6, nVirtualLine: 5 }
    ]
  });

  expect( vaLine.map(( aLine ) => ({
    sPath: aLine.sPath,
    sPathCode: aLine.sPathCode,
    nLine: aLine.nLine,
    nRegionLine: aLine.nRegionLine,
    sKind: aLine.sKind,
    sTarget: aLine.sTarget,
    sStamp: aLine.sStamp,
    bWell: aLine.bWell,
    bMisplaced: aLine.bMisplaced
  }))).toEqual([
    {
      sPath: "assets/data.json.concord", sPathCode: "assets/data.json",
      nLine: 4, nRegionLine: 3,
      sKind: "checks", sTarget: "i-abc123", sStamp: "abcdef1",
      bWell: true, bMisplaced: false
    },
    {
      sPath: "assets/data.json.concord", sPathCode: "assets/data.json",
      nLine: 5, nRegionLine: 4,
      sKind: "checks", sTarget: "", sStamp: "",
      bWell: false, bMisplaced: false
    },
    {
      sPath: "assets/data.json.concord", sPathCode: "assets/data.json",
      nLine: 6, nRegionLine: 5,
      sKind: "proves", sTarget: "", sStamp: "",
      bWell: false, bMisplaced: true
    }
  ]);
});
