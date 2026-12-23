"use strict";

const { fvaRulingForText } = require( "../scripts/motive-ruling-analysis.js" );

// @proves s-7m3p9c
/* {#ut-s8p1sp} */ test( "ruling labels recognize only the two exact labels outside code spans", () => {
  expect( fvaRulingForText( "RULING (CEO): a decision", Infinity )).toEqual([
    { n: 0, sLabel: "RULING (CEO)", bOpening: true }
  ]);
  expect( fvaRulingForText( "`RULING (CEO)` 2026-10-21: decision", Infinity ))
    .toEqual([{ n: 0, sLabel: "RULING (CEO)", bOpening: true }]);
  expect( fvaRulingForText(
    "**`RULING (architect)`** 2026-10-21: decision", Infinity
  )).toEqual([{ n: 2, sLabel: "RULING (architect)", bOpening: true }]);
  expect( fvaRulingForText(
    "A note: RULING (architect) is an attribution", Infinity
  )).toEqual([
    { n: 8, sLabel: "RULING (architect)", bOpening: false }
  ]);
  expect( fvaRulingForText( "Ruling (CEO): case mismatch", Infinity ))
    .toEqual([]);
  expect( fvaRulingForText(
    "The text `RULING (CEO)` is only code", Infinity
  )).toEqual([]);
  expect( fvaRulingForText(
    "RULING (CEO): before marker; RULING (architect): after marker", 14
  )).toEqual([
    { n: 0, sLabel: "RULING (CEO)", bOpening: true }
  ]);
  expect( fvaRulingForText(
    "RULING (architect): first\nRULING (CEO): second", Infinity
  )).toEqual([
    { n: 0, sLabel: "RULING (architect)", bOpening: true },
    { n: 26, sLabel: "RULING (CEO)", bOpening: false }
  ]);
});
