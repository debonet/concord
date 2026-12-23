"use strict";

const { faListForMarker } = require( "../scripts/specification-roots.js" );

// @proves s-8f2n5x
// @proves s-1c7v4m
// @proves s-je03s2
// @proves s-kgnjaq
/* {#ut-hsnyfd} */ test( "classifies architect roots and rejects invalid root-list targets", () => {
  const aStatement = { sId: "s-root01", sType: "s" };
  const aMotive = { sId: "m-root02", sType: "m" };
  const aDefinition = { sId: "d-root03", sType: "d" };
  const aPointer = { sId: "p-root04", sType: "p" };
  const aGuidance = { sId: "g-root05", sType: "g" };
  const aCheck = { sId: "i-check06", sType: "i" };
  const aCtx = {
    avaMarkerForId: new Map([
      [ aStatement.sId, [ aStatement ] ],
      [ aMotive.sId, [ aMotive ] ],
      [ aDefinition.sId, [ aDefinition ] ],
      [ aPointer.sId, [ aPointer ] ],
      [ aGuidance.sId, [ aGuidance ] ],
      [ aCheck.sId, [ aCheck ] ]
    ]),
    avaMarkerForBody: new Map(),
    avaMarkerForLabel: new Map()
  };
  const faMarker = ( sId, sType, sList ) => ({
    sId, sType, sList, sPath: "specs/example.md", nLine: 1
  });

  const aArchStatement = faListForMarker(
    faMarker( "s-child01", "s", "arch" ), aCtx
  );
  expect( aArchStatement ).toMatchObject({
    bArch: true, nArch: 0, vaRef: [], sReason: null
  });

  const aArchMotive = faListForMarker(
    faMarker( "m-reason1", "m", "s-root01,arch,m-root02" ), aCtx
  );
  expect( aArchMotive ).toMatchObject({
    bArch: true, nArch: 1, sReason: null
  });
  expect( aArchMotive.vaRef.map(( aRef ) => aRef.aTarget.sId ))
    .toEqual([ "s-root01", "m-root02" ]);

  expect( faListForMarker(
    faMarker( "p-child02", "p", "arch,s-root01" ), aCtx
  )).toMatchObject({
    bArch: false,
    sReason: "root list on a line of type pointer (p)",
    vaRef: []
  });
  [ "p-root04", "d-root03", "i-check06", "g-root05" ].forEach(( sId ) => {
    expect( faListForMarker(
      faMarker( "s-child02", "s", sId ), aCtx
    ).sReason ).not.toBe( null );
  });
});
