"use strict";

const { fvaRulingForText } = require( "../scripts/spec-map-index.js" );

// @proves s-jmslkk
/* {#ut-s8p1sp} */ test( "ruling labels recognize only the two exact labels outside code spans", () => {
  expect( fvaRulingForText( "RULING (CEO): a decision", Infinity )).toEqual([
    { n: 0, sLabel: "RULING (CEO)", bOpening: true }
  ]);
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
});
