"use strict";

const { fvaCodeReferenceForSide } = require( "../scripts/spec-map-index.js" );

// @proves s-v7ww36
/* {#ut-2ml5ji} */ test( "marks unknown sidecar additions as misplaced references", () => {
  const vaReference = fvaCodeReferenceForSide({
    sPath: "assets/data.json",
    sPathSidecar: "assets/data.json.concord",
    vaOverlayDirective: [
      { sText: "unrecognized metadata", nSidecarLine: 1, nVirtualLine: 1 },
      { sText: "@spec specs/a.md", nSidecarLine: 2, nVirtualLine: 2 },
      { sText: "#im-1234abcd", nSidecarLine: 3, nVirtualLine: 3 }
    ]
  });

  expect( vaReference.map(( aLine ) => [
    aLine.sKind, aLine.bMisplaced, aLine.sPath, aLine.nLine
  ])).toEqual([
    [ "none", true, "assets/data.json.concord", 1 ],
    [ "spec", true, "assets/data.json.concord", 2 ]
  ]);
});
