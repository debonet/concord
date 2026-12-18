"use strict";

const { vaListFence } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-5558fm
/* {#ut-bnywro} */ test( "complete-spec validation enumerates each scoped diagnostic list", () => {
  expect( vaListFence.map(( aList ) => aList.nList ).sort(( nA, nB ) => nA - nB ))
    .toEqual([
      4, 6, 7, 8, 9, 10, 13, 18, 22, 26, 28, 31, 32, 33, 36, 37, 38, 45
    ]);
});
