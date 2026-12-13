"use strict";

const { faReplaceForEdit, fsTextReplaced } = require( "../scripts/spec-map-index.js" );

// @proves s-i63o6a
// @proves s-53ztk4
/* {#ut-moq1w3} */ test( "replaces original spans from right to left without changing surrounding text", () => {
  const aEdit = {
    aMarker: { nOffset: 6, sToken: "beta" },
    sToken: "B"
  };
  expect( faReplaceForEdit( aEdit )).toEqual({
    nOffset: 6, nLength: 4, sText: "B"
  });
  expect( fsTextReplaced( "alpha beta gamma", [
    faReplaceForEdit( aEdit ),
    { nOffset: 0, nLength: 5, sText: "A" }
  ])).toBe( "A B gamma" );
  expect( fsTextReplaced( "unchanged", [])).toBe( "unchanged" );
});
