"use strict";

const { fzCompareScore } = require( "../scripts/spec-map-index.js" );

// @proves s-wrdbhk
/* {#ut-hu9ysq} */ test( "candidate scores sort descending, then by path and line", () => {
  const fScore = ( sPath, nLine, zScore ) => ({
    aCall: { sPath, nLine }, zScore
  });
  const aHigh = fScore( "test/z.test.js", 3, 2 );
  const aPathTie = fScore( "test/a.test.js", 8, 2 );
  const aLineTie = fScore( "test/a.test.js", 2, 2 );
  const aLow = fScore( "test/a.test.js", 1, 1 );

  expect([ aHigh, aPathTie, aLow, aLineTie ].sort( fzCompareScore )).toEqual([
    aLineTie, aPathTie, aHigh, aLow
  ]);
  expect( fzCompareScore( aLineTie, aPathTie )).toBeLessThan( 0 );
  expect( fzCompareScore( aPathTie, aLineTie )).toBeGreaterThan( 0 );
  expect( fzCompareScore( aHigh, aLow )).toBeLessThan( 0 );
});
