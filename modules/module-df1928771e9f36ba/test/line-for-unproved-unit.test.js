"use strict";

const { fsLineForUnproved } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-77c431
// @proves s-emmdvh
/* {#ut-fbtifu} */ test( "formats unresolved statement ids and source locations", () => {
  expect( fsLineForUnproved({
    sId: "s-pend01",
    bNotImplemented: true,
    sPath: "specs/example.md",
    nLine: 17
  })).toBe( "s-pend01  not-yet-implemented  specs/example.md:17" );

  expect( fsLineForUnproved({
    sId: "s-open01",
    bNotImplemented: false,
    sPath: "specs/other.md",
    nLine: 23
  })).toBe( "s-open01  specs/other.md:23" );
});
