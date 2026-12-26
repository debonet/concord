"use strict";

const { faCallForUnit } = require( "../scripts/spec-coverage-map.js" );

// @proves s-wnf4e0
// @proves s-pyrun8
/* {#ut-pyln01} */ test( "faCallForUnit attributes a Python item with a source line and no column", () => {
  const aCall = { sName: "test_answer", nStart: 10, nEnd: 40 };
  expect( faCallForUnit({
    sName: "test_answer",
    nSourceLine: 4,
    nSourceColumn: null,
    vnLineFrame: []
  }, {
    vaPlace: [{ nLineFirst: 4, nLineLast: 4, aCall }]
  })).toBe( aCall );
  expect( faCallForUnit({
    sName: "test_answer",
    nSourceLine: 4,
    nSourceColumn: null,
    vnLineFrame: []
  }, {
    vaPlace: [
      { nLineFirst: 4, nLineLast: 4, aCall },
      { nLineFirst: 4, nLineLast: 4, aCall: {} }
    ]
  })).toBeNull();
});

// @proves s-pyrun8
/* {#ut-pyln02} */ test( "faCallForUnit resolves decorated Python declarations by their declared function line", () => {
  const aCallDecorated = {
    sName: "test_decorated", nStart: 100, nEnd: 150,
    nStartLine: 16, nLine: 16
  };
  expect( faCallForUnit({
    sName: "test_decorated[42]",
    nSourceLine: 17,
    nSourceColumn: null,
    vnLineFrame: []
  }, {
    vaPlace: [{ nLineFirst: 16, nLineLast: 19, aCall: aCallDecorated }]
  })).toBe( aCallDecorated );

  expect( faCallForUnit({
    sName: "test_decorated[42]",
    nSourceLine: 17,
    nSourceColumn: null,
    vnLineFrame: []
  }, {
    vaPlace: [
      { nLineFirst: 16, nLineLast: 19, aCall: aCallDecorated },
      { nLineFirst: 16, nLineLast: 19, aCall: { ...aCallDecorated, nStart: 200 }}
    ]
  })).toBeNull();
});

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
