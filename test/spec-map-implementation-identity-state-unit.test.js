"use strict";

const { faImplementationIdentityState } = require( "../scripts/spec-map-index.js" );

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

// @spec specs/spec-map-line-types.md
// @proves s-1829aw
// @proves s-mhktj1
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
    { nImplementationIdentityVersion: 1 }
  );

  expect( aState.vaImplementationIdentityBad ).toEqual([]);
  expect( aState.vaImplementationGroup.map(( aGroup ) => aGroup.sId ))
    .toEqual([ "1234abcd", "5678abcd" ]);
  expect( aState.vaCodeRef.map(( aRef ) => aRef.sImplementationId ))
    .toEqual([ "1234abcd", "5678abcd" ]);
});

// @proves s-1829aw
// @proves s-mhktj1
// @proves s-93643t
/* {#ut-agp6df} */ test( "reports duplicate, misplaced, and missing identity markers", () => {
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
    { nImplementationIdentityVersion: 1 }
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
    { nImplementationIdentityVersion: 1 }
  );
  expect( aMisplacedState.vaImplementationIdentityBad.map(( aIssue ) => (
    aIssue.sProblem
  ))).toEqual(expect.arrayContaining([
    "implementation group has no persistent #im- identity marker",
    "implementation-group identity marker is not attached to exactly one @implements group"
  ]));

  const aLegacy = faFile( "// @implements s-abc123@1234567\nconst one = 1;" );
  const aLegacyState = faImplementationIdentityState(
    [ aLegacy ], [ faRef( 1, 0, 20 ) ]
  );
  expect( aLegacyState.vaImplementationIdentityBad ).toEqual([]);
  expect( aLegacyState.vaImplementationGroup[ 0 ].sId ).toBeNull();
});

// @proves s-e86s05
/* {#ut-ys5436} */ test( "does not store a legacy identity derived from current location", () => {
  const sText = "// @implements s-abc123@1234567\nfunction legacy() {}";
  const aOriginal = faImplementationIdentityState(
    [ faFile( sText ) ], [ faRef( 1, 0, 20 ) ]
  );
  const aMovedFile = { ...faFile( sText ), sPath: "src/moved.js" };
  const aMovedRef = { ...faRef( 1, 40, 60 ), sPath: "src/moved.js" };
  const aMoved = faImplementationIdentityState([ aMovedFile ], [ aMovedRef ]);
  const aRescoped = faImplementationIdentityState(
    [ faFile( sText ) ], [ faRef( 1, 80, 100 ) ]
  );

  expect( aOriginal.vaImplementationGroup[ 0 ].sId ).toBeNull();
  expect( aMoved.vaImplementationGroup[ 0 ].sId ).toBeNull();
  expect( aRescoped.vaImplementationGroup[ 0 ].sId ).toBeNull();
});
