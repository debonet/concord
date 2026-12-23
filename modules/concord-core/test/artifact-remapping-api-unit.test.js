"use strict";

const { faRemapOperation } = require(
  "../scripts/artifact-remapping.js"
);

// @spec modules/concord-core/specs/artifact-remapping.md
// @proves s-7b4e2c
/* {#ut-3x4ew2} */ test(
  "remap operation has no generic dependency input", () => {
  expect( faRemapOperation.length ).toBe( 0 );
  expect( Object.keys( faRemapOperation())).toEqual([ "fzAssign" ]);
});
