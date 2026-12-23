"use strict";

const { faCallForUnit } = require( "../scripts/spec-coverage-map.js" );

// @proves s-wnf4e0
/* {#ut-bs51ei} */ test( "faCallForUnit attributes calls by source location", () => {
  const aCallExact = { sName: "same runtime title", nStart: 20, nEnd: 30 };
  expect( faCallForUnit({
    sName: "generated title",
    nSourceLine: 2,
    nSourceColumn: 3,
    vnLineFrame: []
  }, {
    vaPlace: [{ nLineFirst: 2, nColumnFirst: 3, aCall: aCallExact }],
    vnLineStart: [ 0, 10 ]
  })).toBe( aCallExact );

  const aCallByOffset = { sName: "parameterized call", nStart: 12, nEnd: 18 };
  expect( faCallForUnit({
    sName: "runtime title changed",
    nSourceLine: 2,
    nSourceColumn: 4,
    vnLineFrame: []
  }, {
    vaPlace: [
      { nOffsetFirst: 12, nOffsetAfter: 18, aCall: aCallByOffset },
      { nOffsetFirst: 24, nOffsetAfter: 32, aCall: {}}
    ],
    vnLineStart: [ 0, 10 ]
  })).toBe( aCallByOffset );

  const aCallOuter = { nStart: 10, nEnd: 60 };
  const aCallInner = { nStart: 20, nEnd: 30 };
  expect( faCallForUnit({
    sName: "fallback title",
    nSourceLine: null,
    nSourceColumn: null,
    vnLineFrame: [ 3, 8 ]
  }, {
    vaPlace: [
      { nLineFirst: 3, nLineLast: 3, aCall: aCallOuter },
      { nLineFirst: 8, nLineLast: 8, aCall: aCallOuter },
      { nLineFirst: 8, nLineLast: 8, aCall: aCallInner }
    ]
  })).toBe( aCallInner );

  expect( faCallForUnit({
    sName: "ambiguous",
    nSourceLine: 2,
    nSourceColumn: 3,
    vnLineFrame: []
  }, {
    vaPlace: [
      { nLineFirst: 2, nColumnFirst: 3, aCall: {}},
      { nLineFirst: 2, nColumnFirst: 3, aCall: {}}
    ],
    vnLineStart: [ 0, 10 ]
  })).toBeNull();
  expect( faCallForUnit({
    sName: "unmapped",
    nSourceLine: null,
    nSourceColumn: null,
    vnLineFrame: []
  }, { vaPlace: [] })).toBeNull();
  expect( faCallForUnit({ sName: null }, { vaPlace: [] })).toBeNull();
});
