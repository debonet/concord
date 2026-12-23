"use strict";

const { fsRulingForMarker } = require( "../scripts/motive-ruling-analysis.js" );

// @proves s-3p9v6c
// @proves s-263wnp
// @proves s-jmslkk
/* {#ut-1q3v0j} */ test( "marker rulings recognize labels and require arch for an architect motive", () => {
  expect( fsRulingForMarker({
    sType: "s", sText: "RULING (CEO): a decision", sList: null
  })).toBe( "opening" );
  expect( fsRulingForMarker({
    sType: "s", sText: "Context RULING (architect) attribution", sList: null
  })).toBe( "mid-line" );
  expect( fsRulingForMarker({
    sType: "m", sText: "RULING (architect): a decision", sList: null
  })).toBe( "root list lacks arch" );
  expect( fsRulingForMarker({
    sType: "m", sText: "RULING (architect): a decision", sList: "arch"
  })).toBeNull();
  expect( fsRulingForMarker({
    sType: "m", sText: "RULING (CEO): a decision", sList: null
  })).toBeNull();
  expect( fsRulingForMarker({
    sType: "m", sText: "No ruling here", sList: null
  })).toBeNull();
});
