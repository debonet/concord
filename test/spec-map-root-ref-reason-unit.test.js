"use strict";

const {
  fsReasonForRefs, fsReasonRetypedForRefs
} = require( "../scripts/spec-map-index.js" );

// @proves s-6or7az
/* {#ut-jck875} */ test( "root references report malformed, self, duplicate, and retyped targets", () => {
  const aMarker = {};
  const aFirst = {};
  const aSecond = {};

  expect( fsReasonForRefs([
    { aTarget: aFirst, sReason: "names an id marked nowhere" }
  ], aMarker )).toBe( "names an id marked nowhere" );
  expect( fsReasonForRefs([
    { aTarget: aMarker, sReason: null }
  ], aMarker )).toBe( "names its own statement" );
  expect( fsReasonForRefs([
    { aTarget: aFirst, sReason: null },
    { aTarget: aFirst, sReason: null }
  ], aMarker )).toBe( "names the same statement twice" );
  expect( fsReasonForRefs([
    { aTarget: aFirst, sReason: null },
    { aTarget: aSecond, sReason: null }
  ], aMarker )).toBeNull();

  expect( fsReasonRetypedForRefs([
    { sId: "s-old", sIdRetyped: null },
    { sId: "s-term", sIdRetyped: "d-term" }
  ])).toBe( "names s-term, retyped: now d-term, a line of type definition (d)" );
  expect( fsReasonRetypedForRefs([
    { sId: "s-good", sIdRetyped: null }
  ])).toBeNull();
});
