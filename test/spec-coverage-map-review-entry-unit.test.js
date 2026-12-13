"use strict";

const { faEntryForLine } = require( "../scripts/spec-coverage-map.js" );

// @proves s-8ixmxa
// @proves s-k46usp
// @proves s-m0ujxb
/* {#ut-2y8r42} */ test( "review line parser recognizes entries and flags malformed leads", () => {
  expect( faEntryForLine(
    "* src/example.js:2-5 abc1234 missing-test — add an edge-case test", 7
  )).toEqual({
    nLine: 7,
    sText: "* src/example.js:2-5 abc1234 missing-test — add an edge-case test",
    bMalformed: false,
    sPath: "src/example.js",
    nFirst: 2,
    nLast: 5,
    sHash: "abc1234",
    sVerdict: "missing-test",
    sReason: "add an edge-case test"
  });

  expect( faEntryForLine(
    "* src/example.js:0-5 abc1234 unspecified — generated code", 8
  )).toMatchObject({ nLine: 8, bMalformed: true, nFirst: 0, nLast: 5 });
  expect( faEntryForLine(
    "* src/example.js:5-2 abc1234 unspecified — generated code", 9
  )).toMatchObject({ nLine: 9, bMalformed: true, nFirst: 5, nLast: 2 });
  expect( faEntryForLine(
    "+ src/example.js:2-5 abc1234 missing-test — wrong bullet", 10
  )).toMatchObject({ nLine: 10, bMalformed: true });
  expect( faEntryForLine(
    "Notes about src/example.js:2-5", 11
  )).toBeNull();
});
