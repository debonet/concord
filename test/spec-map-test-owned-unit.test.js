"use strict";

const { faTestOwned } = require( "../scripts/spec-map-index.js" );

// @proves s-pslzjw
// @proves s-s7wgz7
/* {#ut-gwz6vb} */ test( "selects nearest explicit block owner or derives owners from proof links", () => {
  const aTestCall = ( vaStmtLinked ) => ({
    sKind: "test",
    nStart: 10,
    nEnd: 20,
    vaStmtLinked
  });
  const aBlockOwner = ( sPathOwner, nStart, nEnd ) => ({
    sPlace: "block",
    sPathOwner,
    aCall: { nStart, nEnd }
  });

  const aExplicit = faTestOwned({
    sPath: "test/example.test.js",
    vaGuard: [],
    vaOwner: [
      { sPlace: "file", sPathOwner: "specs/file-owner.md" },
      aBlockOwner( "specs/outer-owner.md", 1, 30 ),
      aBlockOwner( "specs/inner-owner.md", 5, 25 )
    ],
    vaCall: [ aTestCall( [] ) ]
  }, new Set());
  expect( aExplicit.bFull ).toBe( false );
  expect( aExplicit.vaCall[ 0 ].asOwner )
    .toEqual( new Set([ "specs/inner-owner.md" ]) );

  const aDerived = faTestOwned({
    sPath: "test/example.test.js",
    vaGuard: [],
    vaOwner: [
      { sPlace: "file", sPathOwner: "specs/file-owner.md" }
    ],
    vaCall: [ aTestCall([ { sId: "s-abc123", sPath: "specs/proved.md" } ]) ]
  }, new Set([ "s-abc123" ]));
  expect( aDerived.bFull ).toBe( true );
  expect( aDerived.vaCall[ 0 ].asOwner )
    .toEqual( new Set([ "specs/proved.md" ]) );
});
