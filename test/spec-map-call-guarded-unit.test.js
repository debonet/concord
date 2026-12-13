"use strict";

const { faCallGuarded } = require( "../scripts/spec-map-index.js" );

const aStmt = ( sId ) => ({ sId });
const aGuard = ( aStatement, nRegionStart, nRegionEnd, bBacked = true ) => ({
  aStmt: aStatement, nRegionStart, nRegionEnd, bBacked
});

// @proves s-0e75fk
// @proves s-p6dv3k
// @proves s-uny6ly
// @proves s-8usccv
/* {#ut-evncl7} */ test( "counts only backed overlapping guards and deduplicates their statements", () => {
  const aLinked = aStmt( "s-linked" );
  const aGuarded = aStmt( "s-guarded" );
  const aOtherGuarded = aStmt( "s-other" );
  const aCall = {
    sKind: "test", nStart: 20, nEnd: 40,
    vaStmtLinked: [ aLinked, aGuarded ], sLabel: "guarded test"
  };

  const aResult = faCallGuarded( aCall, [
    aGuard( aGuarded, 0, 25 ),
    aGuard( aGuarded, 30, 50 ),
    aGuard( aOtherGuarded, 39, 45 ),
    aGuard( aStmt( "s-unbacked" ), 0, 50, false ),
    aGuard( aStmt( "s-before" ), 0, 20 ),
    aGuard( aStmt( "s-after" ), 40, 50 )
  ]);

  expect( aResult ).toMatchObject({
    ...aCall,
    vaStmtGuard: [ aGuarded, aOtherGuarded ],
    vaStmtCounted: [ aLinked, aGuarded, aOtherGuarded ]
  });
  expect( aCall ).not.toHaveProperty( "vaStmtGuard" );
  expect( aCall ).not.toHaveProperty( "vaStmtCounted" );
});
