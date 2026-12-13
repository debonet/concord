"use strict";

const { fvaUnmeasuredForRecords } = require(
  "../scripts/spec-coverage-measure.js"
);

// @proves s-t0k0n2
/* {#ut-ift1rc} */ test( "a suite record without unmeasured entries contributes none", () => {
  const vaRecord = [
    {
      vaUnmeasured: [{
        sKind: "node", sText: "node child.js", vnUnit: [ 0 ]
      }]
    },
    {},
    { vaUnmeasured: [] }
  ];

  expect( fvaUnmeasuredForRecords( vaRecord, [
    [ 4, [ 7 ] ],
    [ 5, [ 8 ] ],
    [ 6, [ 9 ] ]
  ])).toEqual([{
    sKind: "node",
    sText: "node child.js",
    vnUnit: [ 7 ]
  }]);
  expect( vaRecord[ 1 ]).toEqual({});
});
