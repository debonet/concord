"use strict";

const { faIndexForMarkers } = require( "../scripts/specification-statements.js" );

// @proves s-eabbb6
/* {#ut-vasxl1} */ test( "indexes every valid marker sharing an id body", () => {
  const aSpec = { sId: "s-abc123", sBody: "abc123", bMalformed: false };
  const aMotive = { sId: "m-abc123", sBody: "abc123", bMalformed: false };
  const aDuplicate = { sId: "s-abc123", sBody: "abc123", bMalformed: false };
  const aOther = { sId: "g-xyz789", sBody: "xyz789", bMalformed: false };
  const aMalformed = { sId: "d-abc123", sBody: "abc123", bMalformed: true };
  const aPlaceholder = { sId: null, sBody: null, bMalformed: false };
  const aIndex = faIndexForMarkers([
    aSpec, aMotive, aDuplicate, aOther, aMalformed, aPlaceholder
  ]);

  expect( aIndex.avaMarkerForBody.get( "abc123" )).toEqual([
    aSpec, aMotive, aDuplicate
  ]);
  expect( aIndex.avaMarkerForId.get( "s-abc123" )).toEqual([
    aSpec, aMotive, aDuplicate
  ]);
  expect( aIndex.avaMarkerForId.get( "m-abc123" )).toEqual([
    aSpec, aMotive, aDuplicate
  ]);
  expect( aIndex.avaMarkerForBody.get( "xyz789" )).toEqual([ aOther ]);
  expect( aIndex.avaMarkerForId.has( "d-abc123" )).toBe( false );
  expect( aIndex.avaMarkerForBody.has( null )).toBe( false );
});

// @proves s-xw29cs
/* {#ut-7k2y4p} */ test( "indexes parsed marker records without resolving their references", () => {
  const aMarker = {
    sId: "s-abc123",
    sBody: "abc123",
    sType: "s",
    sText: "A statement.",
    vaRoot: [ { sId: "m-motive", sReason: null } ],
    vaReference: [ { sId: "s-target", sReason: null } ],
    bMalformed: false
  };

  const aIndex = faIndexForMarkers([ aMarker ]);

  expect( aIndex.avaMarkerForId.get( "s-abc123" )).toEqual([ aMarker ]);
  expect( aIndex.avaMarkerForId.get( "s-abc123" )[ 0 ].vaRoot )
    .toBe( aMarker.vaRoot );
  expect( aIndex.avaMarkerForId.get( "s-abc123" )[ 0 ].vaReference )
    .toBe( aMarker.vaReference );
});
