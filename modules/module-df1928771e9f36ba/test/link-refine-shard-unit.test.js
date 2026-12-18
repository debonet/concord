"use strict";

const {
  fnShardForReview, faShardParsed
} = require( "../scripts/link-refine.js" );

// @spec modules/module-df1928771e9f36ba/specs/link-refinement.md
// @proves s-vnyh3u
/* {#ut-o1csyp} */ test( "maps a review id to the one-based SHA-256 shard", () => {
  expect( fnShardForReview( "link-42", 1n )).toBe( 1n );
  expect( fnShardForReview( "link-42", 2n )).toBe( 2n );
  expect( fnShardForReview( "link-42", 7n )).toBe( 3n );
  expect( fnShardForReview( "link-42", 20n )).toBe( 18n );
});

// @proves s-y2844l
/* {#ut-hxq1ww} */ test( "parses only positive in-range shard values", () => {
  expect( faShardParsed( "1/1" )).toEqual({
    nIndex: 1n, nFanout: 1n, sValue: "1/1"
  });
  expect( faShardParsed( "2/5" )).toEqual({
    nIndex: 2n, nFanout: 5n, sValue: "2/5"
  });
  expect( faShardParsed( "01/02" )).toEqual({
    nIndex: 1n, nFanout: 2n, sValue: "1/2"
  });
  for( const sValue of [
    "", "0/2", "3/2", "1/0", "x/2", "1/2/3", "-1/2", "1/-2"
  ]){
    expect( faShardParsed( sValue )).toBe( null );
  }
});
