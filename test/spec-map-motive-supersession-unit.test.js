"use strict";

const { faMotiveSupersession } = require( "../scripts/spec-map-index.js" );

const faMotive = ( sId, sSupersededBy = null, vaOverrides = {}) => ({
  sId,
  sType: "m",
  sSupersededBy,
  bClosed: true,
  sPath: "intent/motives.md",
  nLine: 1,
  ...vaOverrides
});

const faIndex = ( ...vaMarker ) => {
  const maMarker = new Map();
  vaMarker.forEach(( aMarker ) => {
    maMarker.set( aMarker.sId, [
      ...( maMarker.get( aMarker.sId ) || [] ), aMarker
    ]);
  });
  return maMarker;
};

// @proves s-06hocw
// @proves s-bzlx4r
// @proves s-m46ilp
/* {#ut-o6a5xn} */ test( "motive supersession validates endpoints and preserves direct chains", () => {
  const aBlue = faMotive( "m-aaaaaa", "m-bbbbbb" );
  const aRed = faMotive( "m-bbbbbb", "m-cccccc" );
  const aGreen = faMotive( "m-cccccc" );
  const aChain = faMotiveSupersession(
    [ aBlue, aRed, aGreen ], faIndex( aBlue, aRed, aGreen )
  );
  expect( aChain.vaSupersession.map(( aEdge ) => [ aEdge.sOld, aEdge.sNew ]) )
    .toEqual([[ "m-aaaaaa", "m-bbbbbb" ], [ "m-bbbbbb", "m-cccccc" ]]);
  expect( aChain.vaBad ).toEqual([]);

  const aSelf = faMotive( "m-self01", "m-self01" );
  expect( faMotiveSupersession([ aSelf ], faIndex( aSelf )).vaBad[ 0 ].sReason )
    .toBe( "a motive cannot supersede itself" );

  const aMissingTarget = faMotive( "m-old001", "m-miss01" );
  expect( faMotiveSupersession(
    [ aMissingTarget ], faIndex( aMissingTarget )
  ).vaBad[ 0 ].sReason ).toBe( "replacement motive does not resolve" );

  const aWrongKind = faMotive( "s-wrong1", "m-next01", { sType: "s" } );
  const aNext = faMotive( "m-next01" );
  expect( faMotiveSupersession(
    [ aWrongKind, aNext ], faIndex( aWrongKind, aNext )
  ).vaBad[ 0 ].sReason ).toBe(
    "superseded-by attribute may only be carried by a motive"
  );

  const aOld = faMotive( "m-old002", "m-new002" );
  const aNew = faMotive( "m-new002" );
  const aDuplicateOld = faMotive( "m-old002" );
  expect( faMotiveSupersession(
    [ aOld, aNew ], faIndex( aOld, aNew, aDuplicateOld )
  ).vaBad[ 0 ].sReason ).toBe( "superseded motive is ambiguous" );

  const aCycleA = faMotive( "m-cycle1", "m-cycle2" );
  const aCycleB = faMotive( "m-cycle2", "m-cycle1" );
  const aIncoming = faMotive( "m-before", "m-cycle1" );
  const aCyclic = faMotiveSupersession(
    [ aIncoming, aCycleA, aCycleB ], faIndex( aIncoming, aCycleA, aCycleB )
  );
  expect( aCyclic.vaSupersession ).toEqual([]);
  expect( aCyclic.vaBad ).toHaveLength( 3 );
  expect( aCyclic.vaBad.every(( aBad ) => (
    aBad.sReason === "supersession relationships contain a cycle"
  ))).toBe( true );
});
