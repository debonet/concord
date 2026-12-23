"use strict";

const { fvsTargetForMarker } = require(
  "../scripts/artifact-target-resolution.js"
);

// @proves s-7h4j0s
/* {#ut-mzr9vt} */ test( "splits a marker target list in its original order", () => {
  expect( fvsTargetForMarker({ sTargets: null })).toEqual([]);
  expect( fvsTargetForMarker({ sTargets: "s-aaaaaa" })).toEqual([
    "s-aaaaaa"
  ]);
  expect( fvsTargetForMarker({
    sTargets: "specs/build.md#build-and-test,s-aaaaaa,packages/*/specs/"
  })).toEqual([
    "specs/build.md#build-and-test",
    "s-aaaaaa",
    "packages/*/specs/"
  ]);
});
