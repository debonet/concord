"use strict";

const { fvaRulingForBlocks } = require( "../scripts/motive-ruling-analysis.js" );

// @proves s-9c1w5p
// @proves s-72fjkw
/* {#ut-ofv3l2} */ test( "reports rulings before the first marker or throughout an unmarked block", () => {
  expect( fvaRulingForBlocks({
    vaSpecParsed: [{
      sPath: "specs/a.md",
      vaBlock: [
        {
          sSection: "ordinary",
          sText: "RULING (CEO): unmarked text.",
          vnLine: [ 1 ]
        },
        {
          sSection: "exempt",
          sText: "RULING (architect): before {#s-abc123} text "
            + "RULING (CEO): after.",
          vnLine: [ 5 ]
        },
        {
          sText: "No ruling {#s-bcd234} here.",
          vnLine: [ 9 ]
        },
        {
          sText: "{#s-cde345} RULING (CEO): after the first marker.",
          vnLine: [ 13 ]
        }
      ]
    }]
  })).toEqual([
    { sPath: "specs/a.md", nLine: 2, sWhat: "unmarked" },
    { sPath: "specs/a.md", nLine: 6, sWhat: "unmarked" }
  ]);
});
