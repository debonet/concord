"use strict";

const { faGuardRefusalRules } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-e2221f
/* {#ut-i86e2z} */ test( "lists invalid and stale guard lines as refusals, not unbacked guards", () => {
  const taRule = faGuardRefusalRules();

  expect( taRule.map(([ aList ]) => [ aList.nList, aList.sKey ])).toEqual([
    [ 8, "vaLinkBad" ],
    [ 9, "vaStale" ]
  ]);
  expect( taRule[ 0 ][ 1 ]({ bIdAbsent: true })).toBe( true );
  expect( taRule[ 0 ][ 1 ]({ bIdAbsent: false })).toBe( false );
  expect( taRule[ 1 ][ 1 ]({ bGuard: true, bStale: true })).toBe( true );
});
