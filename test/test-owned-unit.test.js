"use strict";

const { faTestOwned } = require( "../scripts/test-owner-analysis.js" );

const faTest = ( asPath = [] ) => ({
  sPath: "test/example.test.js",
  vaOwner: [
    { sPlace: "file", sPathOwner: "specs/file-owner.md" },
    { sPlace: "block", sPathOwner: "specs/outer-owner.md",
      aCall: { nStart: 1, nEnd: 30 } },
    { sPlace: "block", sPathOwner: "specs/inner-owner.md",
      aCall: { nStart: 5, nEnd: 25 } }
  ],
  vaGuard: [],
  vaCall: [{
    sKind: "test", nStart: 10, nEnd: 20,
    vaStmtCounted: asPath.map(( sPath ) => ({ sPath }))
  }]
});

// @proves s-pslzjw
// @proves s-s7wgz7
/* {#ut-gwz6vb} */ test( "selects explicit owners or derives them from counted proof statements", () => {
  const aExplicit = faTestOwned( faTest() );
  expect( aExplicit.bFull ).toBe( false );
  expect( aExplicit.vaCall[ 0 ].asOwner )
    .toEqual( new Set([ "specs/inner-owner.md" ]) );

  const aDerived = faTestOwned( faTest([ "specs/proved.md" ]) );
  expect( aDerived.bFull ).toBe( true );
  expect( aDerived.vaCall[ 0 ].asOwner )
    .toEqual( new Set([ "specs/proved.md" ]) );
});
