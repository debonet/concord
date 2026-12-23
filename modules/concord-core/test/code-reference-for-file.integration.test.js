"use strict";

const { faImplementationReferenceParsing } = require(
  "../../project-index/scripts/implementation-reference-parsing.js"
);
const { fvaRegionScope } = require(
  "../../project-index/scripts/implementation-region-index.js"
);
const fvaCodeReferenceForFile = faImplementationReferenceParsing({
  faLanguageForPath: ( sPath, sText ) => ({
    fvaCodeReference: ( aFile ) => aFile.vaRawReference || []
  }),
  fvaRegionScope,
  fsPosix: ( sPath ) => sPath.replaceAll( "\\", "/" )
}).fvaCodeReferenceForFile;

// @proves s-29je0v
// @proves s-2bvqmm
/* {#it-9repip} */ test( "scopes a mixed directive group to the next group", () => {
  const aFile = {
    sPath: "src/regions.js",
    sText: [
      "const before = 0;",
      "",
      "// @implements s-abc123@1234567",
      "// @tested-by #ut-abc123",
      "// @checks i-abc123@1234567",
      "function first(){ return true; }",
      "// @implements s-def456@abcdef0",
      "function second(){ return false; }",
      ""
    ].join( "\n" ),
    vaRawReference: [
      { sKind: "implements", sTarget: "s-abc123", sStamp: "1234567", bWell: true, nLine: 3 },
      { sKind: "tested-by", sTarget: "#ut-abc123", sStamp: "", bWell: true, nLine: 4 },
      { sKind: "checks", sTarget: "i-abc123", sStamp: "1234567", bWell: true, nLine: 5 },
      { sKind: "implements", sTarget: "s-def456", sStamp: "abcdef0", bWell: true, nLine: 7 }
    ]
  };

  const vaRef = fvaCodeReferenceForFile( aFile );

  expect( vaRef.map(( aRef ) => [
    aRef.sKind, aRef.nSourceStartLine, aRef.bFileWide
  ])).toEqual([
    [ "implements", 6, false ],
    [ "implements", 8, false ],
    [ "tested-by", 6, false ],
    [ "checks", 6, false ]
  ]);
  const aTestedBy = vaRef.find(( aRef ) => aRef.sKind === "tested-by" );
  expect( vaRef.filter(( aRef ) => aRef.sKind === "implements" )
    .filter(( aImpl ) => (
      aImpl.nSourceStartLine < aTestedBy.nSourceEndLine
      && aImpl.nSourceEndLine > aTestedBy.nSourceStartLine
    )).map(( aImpl ) => aImpl.sTarget )).toEqual([ "s-abc123" ]);
});

// @proves s-2bvqmm
// @proves s-er2ah2
/* {#it-erqpor} */ test( "maps sidecar body groups and keeps malformed directive references singular", () => {
  const aFile = {
    bSide: true,
    sPath: "package.json",
    sPathSidecar: "package.json.concord",
    sText: [
      "{",
      "@implements s-abc123@1234567",
      "#im-deadbeef",
      '  "alpha": 1,',
      '  "beta": 2',
      "}",
      ""
    ].join( "\n" ),
    vnLineMap: [ 1, null, null, 2, 3, 4 ],
    vaOverlayDirective: [{
      sText: "@implements s-abc123@1234567",
      nSidecarLine: 4,
      nVirtualLine: 2
    }]
  };

  const vaRef = fvaCodeReferenceForFile( aFile );

  expect( vaRef ).toHaveLength( 1 );
  expect( vaRef[ 0 ]).toMatchObject({
    sKind: "implements",
    sTarget: "s-abc123",
    bSourceTargetRange: true,
    nSourceStartLine: 2,
    nSourceEndLine: 5
  });
  expect( vaRef[ 0 ]).not.toHaveProperty( "bEmptySourceRegion" );

  const aMalformed = fvaCodeReferenceForFile({
    bSide: true,
    sPath: "package.json",
    sPathSidecar: "package.json.concord",
    sText: [ "{", "@implements malformed", '  "alpha": 1,', "}", "" ]
      .join( "\n" ),
    vnLineMap: [ 1, null, 2, 3 ],
    vaOverlayDirective: [{
      sText: "@implements malformed",
      nSidecarLine: 1,
      nVirtualLine: 2
    }]
  });
  expect( aMalformed ).toHaveLength( 1 );
  expect( aMalformed[ 0 ]).toMatchObject({
    sKind: "implements",
    sTarget: "",
    bWell: false
  });
});
