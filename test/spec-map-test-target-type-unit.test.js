"use strict";

const { fsReasonForTestTargetType } = require( "../scripts/spec-map-index.js" );

// @spec specs/spec-map.md
// @proves s-wmc3ut
/* {#ut-y0xdm9} */ test( "interactive checks are rejected as test targets", () => {
  expect( fsReasonForTestTargetType({ sType: "i" })).toBe(
    "names a line of type interactive check (i), which no test proves"
  );
  expect( fsReasonForTestTargetType({ sType: "s" })).toBeNull();
});
