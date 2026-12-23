"use strict";

const { aListStatusConflict } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/artifact-model.md
// @proves s-2vgnq6
/* {#ut-79rv2d} */ test( "lists the pending statement and unique implementing files", () => {
  expect( aListStatusConflict.fsLine({
    aMarker: {
      sPath: "specs/pending.md", nLine: 12, sId: "s-pending",
      bNotImplemented: true
    },
    vaRef: [
      { sPathCode: "src/one.js" },
      { sPath: "src/two.js" },
      { sPathCode: "src/one.js" }
    ]
  })).toBe(
    "specs/pending.md:12  s-pending  not-yet-implemented  "
      + "implemented by src/one.js, src/two.js"
  );
});
