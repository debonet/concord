"use strict";

const { fbInShard, fnShardForReview } = require( "../scripts/link-refine.js" );

// @spec modules/module-df1928771e9f36ba/specs/link-refinement.md
// @proves s-fm7gwn
/* {#ut-1l6pai} */ test( "assigns same-file review candidates to disjoint shards", () => {
  const vaRefs = [
    { sPath: "src/shared.js", sReviewId: "link-a" },
    { sPath: "src/shared.js", sReviewId: "link-b" }
  ];
  const nFanout = 7n;
  expect( vaRefs[ 0 ].sPath ).toBe( vaRefs[ 1 ].sPath );
  expect( fnShardForReview( vaRefs[ 0 ].sReviewId, nFanout )).toBe( 2n );
  expect( fnShardForReview( vaRefs[ 1 ].sReviewId, nFanout )).toBe( 4n );

  for( const aRef of vaRefs ){
    const vaMatching = [];
    for( let nIndex = 1n; nIndex <= nFanout; nIndex++ ){
      if( fbInShard( aRef, { nIndex, nFanout } )){ vaMatching.push( nIndex ); }
    }
    expect( vaMatching ).toEqual([ fnShardForReview( aRef.sReviewId, nFanout ) ]);
  }
  expect( fbInShard( vaRefs[ 0 ], null )).toBe( true );
});
