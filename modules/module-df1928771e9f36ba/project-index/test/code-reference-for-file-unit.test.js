"use strict";

const { faImplementationReferenceParsing } = require(
  "../scripts/implementation-reference-parsing.js"
);
const { fvaRegionScope } = require(
  "../scripts/implementation-region-index.js"
);
const fvaCodeReferenceForFile = faImplementationReferenceParsing({
  faLanguageForPath: ( sPath, sText ) => ({
    fvaCodeReference: ( aFile ) => aFile.vaRawReference || []
  }),
  fvaRegionScope,
  fsPosix: ( sPath ) => sPath.replaceAll( "\\", "/" )
}).fvaCodeReferenceForFile;

// @proves s-29je0v
/* {#ut-8d7k2m} */ test( "reads bare implementation statement links", () => {
  const vaRef = fvaCodeReferenceForFile({
    sPath: "src/bare.js",
    sText: "// @implements s-abc123\nfunction implementsStatement() {}\n",
    vaRawReference: [{
      sKind: "implements", sTarget: "s-abc123", sStamp: "",
      bWell: true, nLine: 1
    }]
  });
  expect( vaRef ).toHaveLength( 1 );
  expect( vaRef[ 0 ]).toMatchObject({
    sKind: "implements",
    sTarget: "s-abc123",
    sStamp: "",
    bWell: true
  });
});
