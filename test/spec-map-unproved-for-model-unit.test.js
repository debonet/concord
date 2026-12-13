"use strict";

const { fvaUnprovedForModel } = require( "../scripts/spec-map-index.js" );

// @proves s-1yuomz
// @proves s-5i1owy
/* {#ut-0ora38} */ test( "leaves guard-only statements unproved but excludes root conclusions", () => {
  const aGuardOnly = { sId: "s-guard01" };
  const aOrdinary = { sId: "s-open01" };
  const aProved = { sId: "s-proved1" };
  const aRoot = { sId: "s-root01" };

  expect( fvaUnprovedForModel(
    [ aGuardOnly, aOrdinary, aProved, aRoot ],
    new Set([ "s-proved1" ]),
    new Set([ aRoot ])
  )).toEqual([ aGuardOnly, aOrdinary ]);
});
