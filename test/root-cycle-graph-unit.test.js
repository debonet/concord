"use strict";

const {
  favaNextForRefs, faCycleIndexForGraph, faRootRefsCycleMarked
} = require(
  "../scripts/specification-roots.js"
);

// @proves s-2r9d5w
/* {#ut-npglt7} */ test( "builds the valid root graph and indexes its cyclic nodes", () => {
  const aFirst = {};
  const aSecond = {};
  const aInvalid = {};
  const aFourth = {};
  const aSelf = {};
  const aTail = {};
  const aEnd = {};
  const vaList = [
    {
      aMarker: aFirst, sReason: null,
      vaRef: [{ aTarget: aSecond }]
    },
    {
      aMarker: aSecond, sReason: null,
      vaRef: [{ aTarget: aFirst }]
    },
    {
      aMarker: aInvalid, sReason: "malformed root",
      vaRef: [{ aTarget: aEnd }]
    }
  ];
  const vaInclusion = [
    { aMarker: aFourth, aTarget: aInvalid, sReason: null },
    { aMarker: aSelf, aTarget: aSelf, sReason: null },
    { aMarker: aTail, aTarget: aFirst, sReason: null },
    { aMarker: aInvalid, aTarget: aEnd, sReason: "malformed inclusion" }
  ];

  const avaNext = favaNextForRefs( vaList, vaInclusion );
  expect( avaNext ).toEqual(new Map([
    [ aFirst, [ aSecond ] ],
    [ aSecond, [ aFirst ] ],
    [ aFourth, [ aInvalid ] ],
    [ aSelf, [ aSelf ] ],
    [ aTail, [ aFirst ] ]
  ]));

  const aCycles = faCycleIndexForGraph( avaNext );
  expect( aCycles.asCycleNode ).toEqual(new Set([
    aFirst, aSecond, aSelf
  ]));
  expect( aCycles.asCycleNode.has( aFourth )).toBe( false );
  expect( aCycles.asCycleNode.has( aTail )).toBe( false );
  expect( faCycleIndexForGraph( new Map()).asCycleNode.size ).toBe( 0 );
});

// @proves s-2r9d5w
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
  const aResult = faRootRefsCycleMarked([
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
      aMarker: aFourth, sReason: null,
      vaRef: []
    },
    {
      aMarker: aSelf, sReason: null,
      vaRef: []
    },
    {
      aMarker: aTail, sReason: null,
      vaRef: []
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

  expect( aResult.vaList.map(( aList ) => aList.sReason)).toEqual([
    "leads back to itself through its roots",
    "leads back to itself through its roots",
    "leads back to itself through its roots",
    "leads back to itself through its roots",
    "leads back to itself through its roots",
    null,
    "malformed root"
  ]);
  expect( aResult.vaInclusion.map(( aIncl ) => aIncl.sReason)).toEqual([
    "lies on a cycle of root references",
    "lies on a cycle of root references",
    null,
    "malformed inclusion"
  ]);
});
