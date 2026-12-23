"use strict";

const { fvaUnprovedForModel } = require(
  "../scripts/statement-root-analysis.js"
);

// @proves s-0c4ef8
// @proves s-5i1owy
// @proves s-1yuomz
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

// @proves s-0c4ef8
// @proves s-174d2d
/* {#ut-v8jr0a} */ test( "marks only statements that are neither proved nor rooted as unproved", () => {
  const aProved = { sId: "s-proved" };
  const aRoot = { sId: "s-root" };
  const aMissing = { sId: "s-missing" };
  expect( fvaUnprovedForModel(
    [ aProved, aRoot, aMissing ], new Set([ aProved.sId ]), new Set([ aRoot ])
  )).toEqual([ aMissing ]);
});
