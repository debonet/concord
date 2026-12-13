"use strict";

const { fsStatusForQuery } = require( "../scripts/spec-map-observations.js" );

// @proves s-hj6k2p
/* {#ut-06nli8} */ test( "observation query status shows malformed reasons and valid entry status", () => {
  expect( fsStatusForQuery({ vaObs: [{ nLine: 12, sStatus: "pending" }] }, {
    nLine: 12, sReason: null
  })).toBe( "pending" );
  expect( fsStatusForQuery({ vaObs: [] }, {
    nLine: 12, sReason: "bad target"
  })).toBe( "malformed (bad target)" );
});
