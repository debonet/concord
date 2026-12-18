"use strict";

const { fvsOutForSpecSplit } = require( "../../../test/migration-test-api.js" );

// @proves s-q0jc18
/* {#ut-gi1zyn} */ test( "formats a line for every generated part in source order", () => {
  const aSpec = { sPath: "specs/parts.md" };
  const vaSplit = [{
    aMarker: { sId: "s-parent1" },
    vtLabel: [ [ "left", "s-child1" ], [ "right", "s-child2" ] ]
  }];

  expect( fvsOutForSpecSplit( aSpec, vaSplit, [
    "* {#s-child1 <s-parent1} Left part.",
    "* {#s-child2 <s-parent1} Right part."
  ])).toEqual([
    "specs/parts.md:1  s-child1  s-parent1  left\n",
    "specs/parts.md:2  s-child2  s-parent1  right\n"
  ]);
});
