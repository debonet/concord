"use strict";
const { fzWriteCount } = require( "../scripts/link-refine.js" );

// @proves s-0ueftg
// @proves s-6bdb49
/* {#ut-gxtr92} */ test( "writes the open total for all candidates and one shard", () => {
  const vaCandidate = [
    { sReviewId: "link-a" },
    { sReviewId: "link-b" }
  ];
  const asReviewed = new Set([ "link-b" ]);
  const aOutput = ( aShard ) => {
    let sOut = "";
    const cStatus = fzWriteCount( vaCandidate, asReviewed, aShard,
      ( sText ) => { sOut += sText; }
    );
    return { cStatus, sOut };
  };

  expect( aOutput( null )).toEqual({ cStatus: 0, sOut: "1\n" });
  expect( aOutput({ nIndex: 2n, nFanout: 7n, sValue: "2/7" }) )
    .toEqual({ cStatus: 0, sOut: "1\n" });
  expect( aOutput({ nIndex: 4n, nFanout: 7n, sValue: "4/7" }) )
    .toEqual({ cStatus: 0, sOut: "0\n" });
});
