"use strict";

const { faImplementationReferenceParsing } = require(
  "../scripts/implementation-reference-parsing.js"
);
const { fvaRegionScope } = require(
  "../scripts/implementation-region-index.js"
);

const { fvaCodeReferenceForFile } = faImplementationReferenceParsing({
  faLanguageForPath: () => null,
  fvaRegionScope,
  fsPosix: ( sPath ) => sPath.replaceAll( "\\", "/" )
});

// @proves s-v7ww36
/* {#ut-2ml5ji} */ test( "marks unknown sidecar additions as misplaced references", () => {
  const vaReference = fvaCodeReferenceForFile({
    bSide: true,
    sPath: "assets/data.json",
    sPathSidecar: "assets/data.json.concord",
    sText: [
      "{", "unrecognized metadata", "@spec specs/a.md", "#im-1234abcd",
      "  \"value\": 1", "}", ""
    ].join( "\n" ),
    vnLineMap: [ 1, null, null, null, 2, 3 ],
    vaOverlayDirective: [
      { sText: "unrecognized metadata", nSidecarLine: 1, nVirtualLine: 2 },
      { sText: "@spec specs/a.md", nSidecarLine: 2, nVirtualLine: 3 },
      { sText: "#im-1234abcd", nSidecarLine: 3, nVirtualLine: 4 }
    ]
  });

  expect( vaReference.map(( aLine ) => [
    aLine.sKind, aLine.bMisplaced, aLine.sPath, aLine.nLine
  ])).toEqual([
    [ "none", true, "assets/data.json.concord", 1 ],
    [ "spec", true, "assets/data.json.concord", 2 ]
  ]);
});
