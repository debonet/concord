"use strict";

const { faListForMarker } = require( "../scripts/specification-roots.js" );

// @proves s-1c7v4m
// @proves s-6or7az
/* {#ut-jck875} */ test( "root references report malformed, self, duplicate, and retyped targets", () => {
  const aFirst = { sId: "s-first1", sType: "s" };
  const aSecond = { sId: "s-secon1", sType: "s" };
  const aRetyped = { sId: "d-term01", sType: "d" };
  const aIndex = {
    avaMarkerForId: new Map([
      [ aFirst.sId, [ aFirst ] ], [ aSecond.sId, [ aSecond ] ],
      [ aRetyped.sId, [ aRetyped ] ]
    ]),
    avaMarkerForBody: new Map([[ "term01", [ aRetyped ] ]]),
    avaMarkerForLabel: new Map()
  };
  const faList = ( sId, sList ) => {
    const aMarker = {
      sId,
      sType: "s",
      sPath: "specs/a.md",
      sList,
      bMalformed: false
    };
    const aCtx = {
      ...aIndex,
      avaMarkerForId: new Map([
        ...aIndex.avaMarkerForId,
        [ sId, [ aMarker ] ]
      ])
    };
    return faListForMarker(aMarker, aCtx);
  };

  expect( faList( "s-malfor", "s-missng" ).sReason )
    .toBe( "names an id marked nowhere" );
  expect( faList( "s-self01", "s-self01" ).sReason )
    .toBe( "names its own statement" );
  expect( faList( "s-dupli1", "s-first1,s-first1" ).sReason )
    .toBe( "names the same statement twice" );
  expect( faList( "s-valid1", "s-first1,s-secon1" ).sReason ).toBeNull();
  expect( faList( "s-retyp1", "s-term01" ) ).toMatchObject({
    sReason: "names s-term01, retyped: now d-term01, a line of type definition (d)"
  });
});
