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

// @proves s-29je0v
// @proves s-2bvqmm
// @proves s-er2ah2
/* {#ut-n3rrbg} */ test( "uses sidecar implementation, test and check links but excludes follows and identity markers", () => {
  const vaReference = fvaCodeReferenceForFile({
    bSide: true,
    sPath: "assets/data.json",
    sPathSidecar: "assets/data.json.concord",
    sText: [
      "@implements s-abc123@abcdef1",
      "@tested-by #ut-xyz789",
      "@checks i-def456@7654321",
      "@follows g-ghi789@1234567",
      "#im-1234abcd",
      "{",
      '  "entry": 1',
      "}",
      ""
    ].join( "\n" ),
    vnLineMap: [ null, null, null, null, null, 1, 2, 3 ],
    vaOverlayDirective: [
      { sText: "@implements s-abc123@abcdef1", nSidecarLine: 1, nVirtualLine: 1 },
      { sText: "@tested-by #ut-xyz789", nSidecarLine: 2, nVirtualLine: 2 },
      { sText: "@checks i-def456@7654321", nSidecarLine: 3, nVirtualLine: 3 },
      { sText: "@follows g-ghi789@1234567", nSidecarLine: 4, nVirtualLine: 4 },
      { sText: "#im-1234abcd", nSidecarLine: 5, nVirtualLine: 5 }
    ]
  });

  expect( vaReference.map(( aLine ) => [
    aLine.sKind, aLine.sTarget, aLine.sPathCode, aLine.sPath
  ])).toEqual([
    [ "implements", "s-abc123", "assets/data.json", "assets/data.json.concord" ],
    [ "tested-by", "#ut-xyz789", "assets/data.json", "assets/data.json.concord" ],
    [ "checks", "i-def456", "assets/data.json", "assets/data.json.concord" ]
  ]);
});
