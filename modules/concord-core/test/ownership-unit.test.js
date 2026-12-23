"use strict";

const { fvsSectionOwner } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-bnd037
/* {#ut-a2r5yt} */ test( "renders missing and unresolved test ownership lists", () => {
  expect( fvsSectionOwner({
    vsPathNoOwner: [ "test/no-owner.test.js" ],
    vaUnresolved: [
      {
        sPath: "test/malformed-owner.test.js", nLine: 2,
        sText: "// @spec", sReason: "malformed"
      },
      {
        sPath: "test/missing-owner.test.js", nLine: 3,
        sText: "// @spec specs/missing.md", sReason: "no such spec"
      }
    ]
  })).toEqual([
    "test files with no owner line (1):\n  test/no-owner.test.js",
    "owner lines that do not resolve (2):\n"
      + "  test/malformed-owner.test.js:2  // @spec  (malformed)\n"
      + "  test/missing-owner.test.js:3  // @spec specs/missing.md  (no such spec)"
  ]);

  expect( fvsSectionOwner({ vsPathNoOwner: [], vaUnresolved: [] })).toEqual([
    "test files with no owner line (0):",
    "owner lines that do not resolve (0):"
  ]);
});
