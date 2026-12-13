"use strict";

const { fvaCodeReferenceForFile } = require( "../scripts/spec-map-index.js" );

// @proves s-m544u1
// @proves s-m5inu7
// @proves s-3m6dwj
// @proves s-01nsp8
// @proves s-23wmhe
// @proves s-gkhfa4
// @proves s-0y4x9b
/* {#ut-9repip} */ test( "scopes a mixed directive group to the next group", () => {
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
    ].join( "\n" )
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

// @proves s-0y4x9b
/* {#ut-8d7k2m} */ test( "reads bare implementation statement links", () => {
  const vaRef = fvaCodeReferenceForFile({
    sPath: "src/bare.js",
    sText: "// @implements s-abc123\nfunction implementsStatement() {}\n"
  });
  expect( vaRef ).toHaveLength( 1 );
  expect( vaRef[ 0 ]).toMatchObject({
    sKind: "implements",
    sTarget: "s-abc123",
    sStamp: "",
    bWell: true
  });
});

// @proves s-wt7bpq
// @proves s-tmfilh
// @proves s-473kbr
/* {#ut-erqpor} */ test( "maps sidecar body groups and keeps malformed directive references singular", () => {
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
