"use strict";

const { fzCompareCandidate } = require( "../scripts/link-propose-evidence.js" );

// @proves s-qzz9rq
// @proves s-qzbfo6
/* {#ut-6lp5a0} */ test( "stale candidates rank first, then score, then path", () => {
  const faCandidate = ( sPath, rScore, sStale = null ) => ({
    sPath, rScore, sStale
  });
  const aFreshLow = faCandidate( "src/z.js", 0.2 );
  const aFreshHighPath = faCandidate( "src/z.js", 0.8 );
  const aFreshTieEarlier = faCandidate( "src/a.js", 0.8 );
  const aStaleLow = faCandidate( "src/zz.js", 0.01, "0000000" );

  expect([
    aFreshLow, aFreshHighPath, aStaleLow, aFreshTieEarlier
  ].sort( fzCompareCandidate )).toEqual([
    aStaleLow, aFreshTieEarlier, aFreshHighPath, aFreshLow
  ]);
  expect( fzCompareCandidate( aStaleLow, aFreshHighPath )).toBeLessThan( 0 );
  expect( fzCompareCandidate( aFreshTieEarlier, aFreshHighPath ))
    .toBeLessThan( 0 );
  expect( fzCompareCandidate( aFreshHighPath, aFreshLow )).toBeLessThan( 0 );
});
