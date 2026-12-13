"use strict";

const { faIndexForMarkers } = require( "../scripts/spec-map-index.js" );

// @proves s-n10cb0
// @proves s-mijuu3
// @proves s-n67sod
// @proves s-v7vm5p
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
