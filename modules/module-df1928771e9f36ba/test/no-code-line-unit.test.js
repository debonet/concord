"use strict";

const { fsLineForNoCode } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-ocpfpw
/* {#ut-ai7v6z} */ test( "formats an interactive check without an implementation link", () => {
  expect( fsLineForNoCode({
    aMarker: {
      sPath: "specs/checks.md",
      nLine: 27,
      sId: "i-check1"
    }
  })).toBe( "specs/checks.md:27  i-check1" );
});
