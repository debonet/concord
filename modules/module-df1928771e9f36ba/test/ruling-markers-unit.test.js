"use strict";

const { fvaRulingForMarkers } = require( "../scripts/motive-ruling-analysis.js" );

// @proves s-9c1w5p
// @proves s-wc98ss
/* {#ut-bmae57} */ test( "reports rulings on marked lines and flags architect motives without arch", () => {
  const vaMarker = [
    {
      bMalformed: false, sType: "s", sPath: "specs/a.md", nLine: 4,
      sId: "s-open1", sText: "RULING (CEO): opening ruling."
    },
    {
      bMalformed: false, sType: "g", sPath: "guidance/a.md", nLine: 8,
      sId: "g-mid01", sText: "Context RULING (architect): mid-line ruling."
    },
    {
      bMalformed: false, sType: "s", sPath: "specs/a.md", nLine: 9,
      sId: "s-code-opening",
      sText: "* `RULING (architect)`"
    },
    {
      bMalformed: false, sType: "s", sPath: "specs/a.md", nLine: 10,
      sId: "s-code-only", sText: "A code span `RULING (CEO)` is not a ruling."
    },
    {
      bMalformed: false, sType: "m", sPath: "intent/a.md", nLine: 12,
      sId: "m-noarch", sText: "RULING (architect): a decision.", sList: "s-root"
    },
    {
      bMalformed: false, sType: "m", sPath: "intent/a.md", nLine: 15,
      sId: "m-hasarch", sText: "RULING (architect): a decision.",
      sList: "arch,s-root"
    },
    {
      bMalformed: false, sType: "m", sPath: "intent/a.md", nLine: 18,
      sId: "m-ceo", sText: "RULING (CEO): a decision.", sList: "s-root"
    },
    {
      bMalformed: false, sType: "s", sPath: "specs/a.md", nLine: 20,
      sId: "s-none", sText: "No ruling here."
    },
    {
      bMalformed: true, sType: "s", sPath: "specs/a.md", nLine: 22,
      sId: "s-bad", sText: "RULING (CEO): malformed marker."
    }
  ];

  expect( fvaRulingForMarkers({ vaMarker })).toEqual([
    { sPath: "specs/a.md", nLine: 4, sWhat: "s-open1  opening" },
    { sPath: "guidance/a.md", nLine: 8, sWhat: "g-mid01  mid-line" },
    { sPath: "specs/a.md", nLine: 9, sWhat: "s-code-opening  opening" },
    { sPath: "intent/a.md", nLine: 12,
      sWhat: "m-noarch  root list lacks arch" }
  ]);
});
