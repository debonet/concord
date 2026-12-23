"use strict";

const { faImplementationReferenceParsing } = require(
  "../scripts/implementation-reference-parsing.js"
);
const { fvaRegionScope } = require(
  "../scripts/implementation-region-index.js"
);

const faParser = ( fvaCodeReference ) => faImplementationReferenceParsing({
  faLanguageForPath: () => ({ fvaCodeReference }),
  fvaRegionScope,
  fsPosix: ( sPath ) => sPath.replaceAll( "\\", "/" )
});

// @proves s-29je0v
/* {#ut-8rd3h1} */ test( "parses language references, scopes them, orders code links, and retains other references", () => {
  const vaCodeReference = [
    { sPath: "src/a.js", nLine: 4, sKind: "implements", sTarget: "s-abc123", sStamp: "1234567", bWell: true },
    { sPath: "src/a.js", nLine: 3, sKind: "tested-by", sTarget: "#ut-abc123", sStamp: "", bWell: true },
    { sPath: "src/a.js", nLine: 2, sKind: "checks", sTarget: "i-abc123", sStamp: "1234567", bWell: true },
    { sPath: "src/a.js", nLine: 5, sKind: "follows", sTarget: "g-abc123", sStamp: "1234567", bWell: true }
  ];
  const { fvaCodeReferenceForFile } = faParser(() => vaCodeReference);
  const aFile = {
    sPath: "src/a.js",
    sText: [
      "const before = 0;",
      "// @checks i-abc123@1234567",
      "// @tested-by #ut-abc123",
      "// @implements s-abc123@1234567",
      "// @follows g-abc123@1234567",
      "function body() {}",
      ""
    ].join( "\n" )
  };

  const vaRef = fvaCodeReferenceForFile( aFile );

  expect( vaRef.map(( aRef ) => aRef.sKind )).toEqual([
    "implements", "tested-by", "checks", "follows"
  ]);
  expect( vaRef.slice( 0, 3 ).map(( aRef ) => [
    aRef.nSourceStartLine, aRef.nSourceEndLine, aRef.bFileWide
  ])).toEqual([
    [ 5, 7, false ], [ 5, 7, false ], [ 5, 7, false ]
  ]);
  expect( vaRef[ 3 ]).toBe( vaCodeReference[ 3 ]);
});

// @proves s-tmfilh
// @proves s-bnd030
/* {#ut-b6p4x2} */ test( "maps sidecar directive groups through virtual lines to target lines", () => {
  const { fvaCodeReferenceForFile } = faParser(() => []);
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
    sPath: "package.json.concord",
    sPathCode: "package.json",
    sTarget: "s-abc123",
    bSourceTargetRange: true,
    nSourceStartLine: 2,
    nSourceEndLine: 5
  });
  expect( vaRef[ 0 ]).not.toHaveProperty( "bEmptySourceRegion" );
});
