"use strict";

const { fvsTermForText } = require( "../scripts/query-term-analysis.js" );

// @proves s-6k9r3m
/* {#ut-9uda3q} */ test( "extracts unique quoted terms of the minimum length", () => {
  expect( fvsTermForText(
    "Use `alpha` and `beta`; say \"alpha\" and \"gamma\"; ignore `xy`."
  )).toEqual([ "alpha", "beta", "gamma" ]);
});
