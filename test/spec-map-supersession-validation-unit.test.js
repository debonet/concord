"use strict";

const { fvsReasonForSupersededBy } = require( "../scripts/spec-map-index.js" );

// @proves s-bzlx4r
/* {#ut-cwx9cc} */ test( "supersession attribute validation checks type, shape, and id syntax", () => {
  const aMotive = {
    sType: "m",
    sSupersededBy: "m-bbbbbb",
    bClosed: true
  };

  expect( fvsReasonForSupersededBy({ ...aMotive, sSupersededBy: null }))
    .toEqual([]);
  expect( fvsReasonForSupersededBy( aMotive )).toEqual([]);
  expect( fvsReasonForSupersededBy({ ...aMotive, sType: "s" }))
    .toEqual([ "superseded-by attribute may only be carried by a motive" ]);
  expect( fvsReasonForSupersededBy({ ...aMotive, bClosed: false }))
    .toEqual([ "malformed or repeated superseded-by attribute" ]);
  expect( fvsReasonForSupersededBy({ ...aMotive, sSupersededBy: "m-?" }))
    .toEqual([ "superseded-by must name a complete motive id" ]);
});
