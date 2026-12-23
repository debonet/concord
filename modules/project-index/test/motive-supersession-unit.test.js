"use strict";

const { faMotiveSupersession } = require(
  "../scripts/motive-supersession-analysis.js"
);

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

const faStatement = ( sId, sList = null, vaInclusion = []) => ({
  sId,
  sType: "s",
  sSupersededBy: null,
  sList,
  vaInclusion,
  bClosed: true,
  bMalformed: false,
  bPlaceholder: false,
  sLabel: null,
  sPath: "specs/child.md",
  nLine: 4
});

// @proves s-akak2m
// @proves s-m46ilp
// @proves s-06hocw
// @proves s-z7n6kd
// @proves s-a4k7q2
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

// @proves s-lq51jk
/* {#ut-r4m9k1} */ test( "motive supersession resolves motive endpoints and rejects cycles", () => {
  const aOld = faMotive( "m-old001", "m-new001" );
  const aNew = faMotive( "m-new001" );
  const aResult = faMotiveSupersession(
    [ aOld, aNew ], new Map([
      [ aOld.sId, [ aOld ] ], [ aNew.sId, [ aNew ] ]
    ])
  );

  expect( aResult.vaSupersession ).toMatchObject([
    { sOld: "m-old001", sNew: "m-new001", aOld, aNew }
  ]);
  expect( aResult.vaBad ).toEqual([]);

  const aCycleA = faMotive( "m-cycle1", "m-cycle2" );
  const aCycleB = faMotive( "m-cycle2", "m-cycle1" );
  const aCycle = faMotiveSupersession(
    [ aCycleA, aCycleB ], new Map([
      [ aCycleA.sId, [ aCycleA ] ], [ aCycleB.sId, [ aCycleB ] ]
    ])
  );
  expect( aCycle.vaSupersession ).toEqual([]);
  expect( aCycle.vaBad ).toHaveLength( 2 );
});

