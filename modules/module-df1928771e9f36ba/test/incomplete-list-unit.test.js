"use strict";

const { aListIncomplete, fbListCounts } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-xuw25u
/* {#ut-b2sgvj} */ test( "the completeness report is counted only for complete specs", () => {
  expect( aListIncomplete ).toMatchObject({
    nList: 10,
    sKey: "vaIncomplete",
    bComplete: true
  });
  expect( fbListCounts({ bComplete: false }, aListIncomplete )).toBe( false );
  expect( fbListCounts({ bComplete: true }, aListIncomplete )).toBe( true );
});
