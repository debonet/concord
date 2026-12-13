"use strict";

const {
  faRootRefsCycleMarked, fsReasonForInclusion
} = require( "../scripts/spec-map-index.js" );

// @proves s-6or7az
// @proves s-bbaxpr
/* {#ut-n08ew2} */ test( "marks cyclic root references and classifies bad inclusions", () => {
  const aFirst = {};
  const aSecond = {};
  const aTail = {};
  const aEnd = {};
  const aResult = faRootRefsCycleMarked([
    {
      aMarker: aFirst, sReason: null, sReasonBase: null,
      vaRef: [{ aTarget: aSecond }]
    },
    {
      aMarker: aSecond, sReason: null, sReasonBase: null,
      vaRef: [{ aTarget: aFirst }]
    },
    {
      aMarker: aTail, sReason: null, sReasonBase: null,
      vaRef: [{ aTarget: aEnd }]
    }
  ], [
    { aMarker: aFirst, aTarget: aSecond, sReason: null },
    { aMarker: aTail, aTarget: aEnd, sReason: null }
  ]);

  expect( aResult.vaList.map(( a ) => a.sReason )).toEqual([
    "leads back to itself through its roots",
    "leads back to itself through its roots",
    null
  ]);
  expect( aResult.vaInclusion.map(( a ) => a.sReason )).toEqual([
    "lies on a cycle of root references", null
  ]);
  expect( fsReasonForInclusion(
    { aTarget: aFirst, sReason: "not in the form {s-xxxxxx}" },
    aFirst,
    new Set([ aFirst ])
  )).toBe( "not in the form {s-xxxxxx}" );
  expect( fsReasonForInclusion(
    { aTarget: aFirst, sReason: null }, aFirst, new Set()
  )).toBe( "names its own statement" );
  expect( fsReasonForInclusion(
    { aTarget: aSecond, sReason: null }, aFirst, new Set([ aSecond ])
  )).toBe( "names a line its root list also names" );
  expect( fsReasonForInclusion(
    { aTarget: aSecond, sReason: null }, aFirst, new Set()
  )).toBe( null );
});
