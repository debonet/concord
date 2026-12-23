"use strict";

const { faImplementationIdentityState } = require(
  "../scripts/implementation-identity-index.js"
);

const faConfig = ( nImplementationIdentityVersion ) => ({
  faLanguageForPath: () => null,
  nImplementationIdentityVersion
});

const faRef = ( nLine, nRegionStart, nRegionEnd ) => ({
  sKind: "implements",
  sPath: "src/example.js",
  sId: "s-abc123",
  nLine,
  nRegionStart,
  nRegionEnd,
  nIndent: 0,
  bFileWide: false
});

const faFile = ( sText ) => ({
  sPath: "src/example.js",
  sText,
  bSide: false
});

// @proves s-1829aw
// @proves s-8eb954
// @proves s-83jz6m
// @proves s-bnd066
/* {#ut-kzi1gw} */ test( "associates each persistent implementation id with one directive group", () => {
  const aFile = faFile([
    "// @implements s-abc123@1234567",
    "// @tested-by #ut-abcdef",
    "// @checks i-abc123@1234567",
    "// #im-1234abcd",
    "const one = 1;",
    "",
    "// @implements s-abc123@1234567",
    "// #im-5678abcd",
    "const two = 2;"
  ].join( "\n" ));
  const aState = faImplementationIdentityState(
    [ aFile ], [ faRef( 1, 0, 20 ), faRef( 7, 30, 50 ) ],
    faConfig( 1 )
  );

  expect( aState.vaImplementationIdentityBad ).toEqual([]);
  expect( aState.vaImplementationGroup.map(( aGroup ) => aGroup.sId ))
    .toEqual([ "1234abcd", "5678abcd" ]);
  expect( aState.vaCodeRef.map(( aRef ) => aRef.sImplementationId ))
    .toEqual([ "1234abcd", "5678abcd" ]);

  const aSidecar = {
    sPath: "assets/package.json",
    sPathSidecar: "assets/package.json.concord",
    sText: [
      "{",
      "@implements s-abc123",
      "@tested-by #ut-abcdef",
      "#im-9abc1234",
      '  "alpha": 1,',
      '  "beta": 2',
      "}"
    ].join( "\n" ),
    bSide: true
  };
  const aSidecarState = faImplementationIdentityState(
    [ aSidecar ], [{
      ...faRef( 2, 0, 1 ),
      sPath: "assets/package.json",
      sPathCode: "assets/package.json",
      nLine: 2,
      nRegionLine: 2,
      nRegionStart: 0,
      nRegionEnd: 1,
      bSide: true
    }], faConfig( 1 )
  );
  expect( aSidecarState.vaImplementationIdentityBad ).toEqual([]);
  expect( aSidecarState.vaCodeRef[ 0 ].sImplementationId ).toBe( "9abc1234" );
});

// @proves s-1829aw
// @proves s-bnd022
// @proves s-8eb954
// @proves s-83jz6m
/* {#ut-agp6df} */ test( "reports duplicate, misplaced, and missing identity markers", () => {
  const aUnversioned = faFile(
    "// @implements s-abc123@1234567\nconst legacy = 1;"
  );
  const aUnversionedState = faImplementationIdentityState(
    [ aUnversioned ], [ faRef( 1, 0, 20 ) ], {
      faLanguageForPath: () => null
    }
  );
  expect( aUnversionedState.vaImplementationIdentityBad ).toEqual([]);
  expect( aUnversionedState.vaImplementationGroup[ 0 ].sId ).toBeNull();

  const aCommentFile = faFile([
    'const text = "#im-deadbeef";',
    "// @implements s-abc123@1234567",
    "// #im-1234abcd",
    "const value = 1;"
  ].join( "\n" ));
  const aCommentState = faImplementationIdentityState(
    [ aCommentFile ], [ faRef( 2, 0, 60 ) ], {
      faLanguageForPath: () => ({
        sName: "javascript",
        ftComments: ({ sText }) => [
          Array.from( sText.matchAll(/^\s*\/\/.*$/gm), ( aMatch ) => (
            aMatch.index + aMatch[ 0 ].indexOf( "//" )
          )),
          []
        ]
      }),
      nImplementationIdentityVersion: 1
    }
  );
  expect( aCommentState.vaImplementationIdentityBad ).toEqual([]);
  expect( aCommentState.vaImplementationGroup[ 0 ].sId ).toBe( "1234abcd" );

  const aDuplicate = faFile([
    "// @implements s-abc123@1234567",
    "// #im-1234abcd",
    "const one = 1;",
    "",
    "// @implements s-abc123@1234567",
    "// #im-1234abcd",
    "const two = 2;"
  ].join( "\n" ));
  const aDuplicateState = faImplementationIdentityState(
    [ aDuplicate ], [ faRef( 1, 0, 20 ), faRef( 5, 30, 50 ) ],
    faConfig( 1 )
  );
  expect( aDuplicateState.vaImplementationIdentityBad.filter(( aIssue ) => (
    aIssue.sProblem.includes( "duplicate implementation-group identity" )
  ))).toHaveLength( 2 );

  const aMisplaced = faFile([
    "// @implements s-abc123@1234567",
    "",
    "// #im-1234abcd",
    "const one = 1;"
  ].join( "\n" ));
  const aMisplacedState = faImplementationIdentityState(
    [ aMisplaced ], [ faRef( 1, 0, 20 ) ],
    faConfig( 1 )
  );
  expect( aMisplacedState.vaImplementationIdentityBad.map(( aIssue ) => (
    aIssue.sProblem
  ))).toEqual(expect.arrayContaining([
    "implementation group has no persistent #im- identity marker",
    "implementation-group identity marker is not attached to exactly one @implements group"
  ]));

  const aLegacy = faFile( "// @implements s-abc123@1234567\nconst one = 1;" );
  const aLegacyState = faImplementationIdentityState(
    [ aLegacy ], [ faRef( 1, 0, 20 ) ], faConfig( 0 )
  );
  expect( aLegacyState.vaImplementationIdentityBad ).toEqual([]);
  expect( aLegacyState.vaImplementationGroup[ 0 ].sId ).toBeNull();

  const aVersionOneState = faImplementationIdentityState(
    [ aLegacy ], [ faRef( 1, 0, 20 ) ], faConfig( 1 )
  );
  expect( aVersionOneState.vaImplementationIdentityBad.map(( aIssue ) => (
    aIssue.sProblem
  ))).toEqual([ "implementation group has no persistent #im- identity marker" ]);

  expect(() => faImplementationIdentityState(
    [], [], {}
  )).toThrow( new TypeError( "faLanguageForPath is required" ));

  const aMalformedMarkerState = faImplementationIdentityState(
    [ faFile( "// malformed #im-short" ) ], [], faConfig( 1 )
  );
  expect( aMalformedMarkerState.vaImplementationIdentityBad ).toEqual([{
    sPath: "src/example.js", nLine: 1,
    sProblem: "malformed implementation-group identity marker"
  }]);

  const aWrongIndent = faFile([
    "// @implements s-abc123@1234567",
    "  // #im-1234abcd",
    "const value = 1;"
  ].join( "\n" ));
  const aWrongIndentState = faImplementationIdentityState(
    [ aWrongIndent ], [ faRef( 1, 0, 40 ) ], faConfig( 1 )
  );
  expect( aWrongIndentState.vaImplementationIdentityBad ).toContainEqual({
    sPath: "src/example.js", nLine: 2,
    sProblem: "implementation-group identity marker has the wrong indentation"
  });
});

// @proves s-e86s05
// @proves s-8eb954
/* {#ut-ys5436} */ test( "does not store a legacy identity derived from current location", () => {
  const sText = "// @implements s-abc123@1234567\nfunction legacy() {}";
  const aOriginal = faImplementationIdentityState(
    [ faFile( sText ) ], [ faRef( 1, 0, 20 ) ], faConfig( 0 )
  );
  const aMovedFile = { ...faFile( sText ), sPath: "src/moved.js" };
  const aMovedRef = { ...faRef( 1, 40, 60 ), sPath: "src/moved.js" };
  const aMoved = faImplementationIdentityState(
    [ aMovedFile ], [ aMovedRef ], faConfig( 0 )
  );
  const aRescoped = faImplementationIdentityState(
    [ faFile( sText ) ], [ faRef( 1, 80, 100 ) ], faConfig( 0 )
  );

  expect( aOriginal.vaImplementationGroup[ 0 ].sId ).toBeNull();
  expect( aMoved.vaImplementationGroup[ 0 ].sId ).toBeNull();
  expect( aRescoped.vaImplementationGroup[ 0 ].sId ).toBeNull();
});
