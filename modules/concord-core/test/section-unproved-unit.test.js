"use strict";

const { fsSectionUnproved } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-gpqy5p
/* {#ut-q2mzc3} */ test( "formats each unproved statement with its source location", () => {
  expect( fsSectionUnproved({
    vaUnproved: [
      { sId: "s-miss01", sPath: "specs/a.md", nLine: 7 },
      {
        sId: "s-miss02", bNotImplemented: true,
        sPath: "specs/b.md", nLine: 11
      }
    ]
  })).toBe(
    "statements no test proves (2):\n"
      + "  s-miss01  specs/a.md:7\n"
      + "  s-miss02  not-yet-implemented  specs/b.md:11"
  );
});
