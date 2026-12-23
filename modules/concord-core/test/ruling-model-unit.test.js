"use strict";

const { fvaRulingForModel } = require( "../scripts/motive-ruling-analysis.js" );

// @proves s-9c1w5p
/* {#ut-631vom} */ test( "collects marked and unmarked rulings in path and line order", () => {
  const vaFound = fvaRulingForModel({
    vaMarker: [
      {
        bMalformed: false, sType: "s", sPath: "specs/z.md", nLine: 9,
        sId: "s-mid001", sText: "A rule with RULING (CEO) inside."
      },
      {
        bMalformed: false, sType: "d", sPath: "specs/a.md", nLine: 4,
        sId: "d-open1", sText: "RULING (architect): decide this."
      }
    ],
    vaSpecParsed: [{
      sPath: "specs/a.md",
      vaBlock: [{ sText: "RULING (CEO): an unmarked ruling.", vnLine: [ 1 ] }]
    }]
  });

  expect( vaFound ).toEqual([
    { sPath: "specs/a.md", nLine: 2, sWhat: "unmarked" },
    { sPath: "specs/a.md", nLine: 4, sWhat: "d-open1  opening" },
    { sPath: "specs/z.md", nLine: 9, sWhat: "s-mid001  mid-line" }
  ]);
});
