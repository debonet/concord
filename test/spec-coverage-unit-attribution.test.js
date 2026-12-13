"use strict";

const {
  fvvnUnitForStmt, fvvnUnitForCoverage, nUnitFile
} = require( "../scripts/spec-coverage-collect.js" );

// @proves s-446dq0
// @proves s-tinzvo
/* {#ut-dq6k4z} */ test( "statement counts map to invocations and file-level work", () => {
  expect( fvvnUnitForStmt([ 5, 3, 0 ], [
    new Map([[ 0, 2 ], [ 1, 1 ]]),
    new Map([[ 0, 3 ], [ 1, 2 ]])
  ])).toEqual([
    [ 0, 1 ],
    [ 0, 1 ],
    []
  ]);

  expect( fvvnUnitForStmt([ 8, 4 ], [
    new Map([[ 0, 3 ], [ 1, 4 ]]),
    new Map([[ 0, 2 ]])
  ])).toEqual([
    [ 0, 1, nUnitFile ],
    [ 0 ]
  ]);
});

// @proves s-446dq0
// @proves s-tinzvo
// @proves s-hs8u5y
/* {#ut-0z0c3x} */ test( "coverage uses invocation and file-level units by granularity", () => {
  const aFileCov = { s: { 0: 8, 1: 4, 2: 0 }};
  const vazTest = [
    new Map([[ 0, 3 ], [ 1, 4 ]]),
    new Map([[ 0, 2 ]])
  ];

  expect( fvvnUnitForCoverage( aFileCov, vazTest, true )).toEqual([
    [ 0, 1, nUnitFile ], [ 0 ], []
  ]);
  expect( fvvnUnitForCoverage( aFileCov, vazTest, false )).toEqual([
    [ nUnitFile ], [ nUnitFile ], []
  ]);
});
