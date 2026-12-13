"use strict";

const {
  fsReasonMalformed,
  fsReasonForParts,
  fvsPartForMarker,
  faSegAt,
  fnOffsetAt
} = require( "../scripts/spec-map-index.js" );

// @proves s-7llevg
// @proves s-gry2es
/* {#ut-br7fyo} */ test( "classifies malformed marker forms and validates part lists", () => {
  const aBlock = { sKind: "paragraph" };
  const aWellFormed = { bWell: true, bClosed: true, sType: "s" };

  expect( fsReasonMalformed( aWellFormed, aBlock, "Statement" )).toBeNull();
  expect( fsReasonMalformed(
    { bWell: false, bClosed: true, sType: "x" }, aBlock, "Statement"
  )).toBe( "malformed: no line type x" );
  expect( fsReasonMalformed(
    { bWell: false, bClosed: true, sType: "s" }, aBlock, "Statement"
  )).toBe( "malformed" );
  expect( fsReasonMalformed(
    { bWell: true, bClosed: false, sType: "s" }, aBlock, "Statement"
  )).toBe( "malformed" );
  expect( fsReasonMalformed(
    aWellFormed, { sKind: "heading" }, "Statement"
  )).toBe( "malformed" );
  expect( fsReasonMalformed( aWellFormed, aBlock, "" )).toBe( "malformed" );

  expect( fsReasonForParts([ "alpha", "beta-2" ])).toBeNull();
  expect( fsReasonForParts([ "Alpha", "beta" ])).toBe(
    "part list holds a label in another form"
  );
  expect( fsReasonForParts([ "alpha", "alpha" ])).toBe(
    "part list names a label twice"
  );
  expect( fvsPartForMarker({ sType: "s", sParts: "alpha,beta-2" }))
    .toEqual([ "alpha", "beta-2" ]);
  expect( fvsPartForMarker({ sType: "p", sParts: "alpha,beta" })).toBeNull();
  expect( fvsPartForMarker({ sType: "s", sParts: "Alpha,beta" })).toBeNull();
  expect( fvsPartForMarker({ sType: "s", sParts: "alpha,alpha" })).toBeNull();
  expect( fvsPartForMarker({ sType: "s", sParts: null })).toBeNull();
});

// @proves s-ixasv4
/* {#ut-gif6tj} */ test( "maps source positions through the segment containing each offset", () => {
  const vaSeg = [
    { nStart: 0, nLine: 1, nCol: 2 },
    { nStart: 4, nLine: 2, nCol: 1 }
  ];
  const aBlock = { vaSeg };
  const aContext = { vnLineStart: [ 0, 10, 20 ] };

  expect( faSegAt( vaSeg, 0 )).toBe( vaSeg[ 0 ]);
  expect( faSegAt( vaSeg, 4 )).toBe( vaSeg[ 1 ]);
  expect( faSegAt( vaSeg, 6 )).toBe( vaSeg[ 1 ]);
  expect( fnOffsetAt( aContext, aBlock, 6 )).toBe( 23 );
});
