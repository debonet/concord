"use strict";

const {
  faOpenForShard, fnShardForReview
} = require( "../scripts/link-refine.js" );

// @proves s-syibma
/* {#ut-t8buh0} */ test( "filters reviewed candidates and returns only open candidates in the selected shard", () => {
  const vaCandidate = Array.from({ length: 12 }, ( _, n ) => ({
    sReviewId: `link-${String( n ).padStart( 16, "0" )}`
  }));
  const aShard = { nIndex: 1n, nFanout: 2n, sValue: "1/2" };
  const vaInShard = vaCandidate.filter(( aEntry ) => (
    fnShardForReview( aEntry.sReviewId, aShard.nFanout ) === aShard.nIndex
  ));
  const aReviewed = vaInShard[ 0 ];
  const asReviewed = new Set([ aReviewed.sReviewId ]);

  expect( vaInShard.length ).toBeGreaterThan( 1 );
  expect( faOpenForShard( vaCandidate, asReviewed, aShard )).toEqual({
    vaOpenAll: vaCandidate.filter(( aEntry ) => (
      aEntry.sReviewId !== aReviewed.sReviewId
    )),
    vaOpen: vaInShard.filter(( aEntry ) => (
      aEntry.sReviewId !== aReviewed.sReviewId
    ))
  });
  expect( faOpenForShard( vaCandidate, asReviewed, null ).vaOpen )
    .toEqual( vaCandidate.filter(( aEntry ) => (
      aEntry.sReviewId !== aReviewed.sReviewId
    )));
});
