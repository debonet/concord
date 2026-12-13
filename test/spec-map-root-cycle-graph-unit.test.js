"use strict";

const {
  favaNextForRefs, faCycleIndexForGraph
} = require( "../scripts/spec-map-index.js" );

// @proves s-6or7az
// @proves s-bbaxpr
/* {#ut-q1gyef} */ test( "indexes only valid root edges and identifies cyclic nodes", () => {
  const aFirst = {};
  const aSecond = {};
  const aThird = {};
  const aFourth = {};
  const aSelf = {};
  const aTail = {};
  const aEnd = {};
  const aBad = {};
  const avaNext = favaNextForRefs([
    {
      aMarker: aFirst, sReason: null,
      vaRef: [{ aTarget: aSecond }]
    },
    {
      aMarker: aSecond, sReason: null,
      vaRef: [{ aTarget: aFirst }]
    },
    {
      aMarker: aThird, sReason: null,
      vaRef: [{ aTarget: aFourth }]
    },
    {
      aMarker: aBad, sReason: "malformed root", vaRef: [{ aTarget: aFirst }]
    }
  ], [
    { aMarker: aFourth, aTarget: aThird, sReason: null },
    { aMarker: aSelf, aTarget: aSelf, sReason: null },
    { aMarker: aTail, aTarget: aEnd, sReason: null },
    { aMarker: aBad, aTarget: aFirst, sReason: "malformed inclusion" }
  ]);

  expect( avaNext.get( aBad )).toBeUndefined();
  expect( avaNext.get( aFirst )).toEqual([ aSecond ]);
  expect( avaNext.get( aFourth )).toEqual([ aThird ]);

  const aIndex = faCycleIndexForGraph( avaNext );
  expect( aIndex.asCycleNode ).toEqual(new Set([
    aFirst, aSecond, aThird, aFourth, aSelf
  ]));
  expect( aIndex.aComponentForNode.get( aFirst )).toBe(
    aIndex.aComponentForNode.get( aSecond )
  );
  expect( aIndex.aComponentForNode.get( aThird )).toBe(
    aIndex.aComponentForNode.get( aFourth )
  );
  expect( aIndex.aComponentForNode.get( aFirst )).not.toBe(
    aIndex.aComponentForNode.get( aThird )
  );
  expect( aIndex.asCycleNode.has( aTail )).toBe( false );
  expect( aIndex.asCycleNode.has( aEnd )).toBe( false );
});
