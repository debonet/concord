"use strict";

const {
  vaListFence, fbAlways, fbIdAbsent
} = require( "../../../test/diagnostic-test-api.js" );

// @proves s-5558fm
/* {#ut-kfezav} */ test( "registers every refusal-list category and leaves list 25 out", () => {
  expect( vaListFence.map(( aList ) => `${aList.nList}:${aList.sKey}` ))
    .toEqual([
      "4:vaUnresolved", "6:vaMarkerBad", "7:vaUnproved", "8:vaLinkBad",
      "9:vaStale", "10:vaIncomplete", "13:vaRootBad", "18:vaFenceUnclosed",
      "22:vaDangling", "26:vaFollowsBad", "28:vaNoCode",
      "31:vaNoImplementation", "32:vaNoTestedBy", "33:vaCodeRefBad",
      "37:vaSupersessionBad", "36:vaStatusConflict", "38:vaSideBad",
      "45:vaImplementationIdentityBad"
    ]);
});

// @proves s-o2x8cs
/* {#ut-h0n8kz} */ test( "the always-refusing list predicate accepts every entry", () => {
  expect( fbAlways({ bIdAbsent: false })).toBe( true );
  expect( fbAlways({ bIdAbsent: true })).toBe( true );
});

// @proves s-o2x8cs
/* {#ut-z63wva} */ test( "the conditional refusal predicate follows missing-id evidence", () => {
  expect( fbIdAbsent({ bIdAbsent: true })).toBe( true );
  expect( fbIdAbsent({ bIdAbsent: false })).toBe( false );
});
