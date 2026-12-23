"use strict";

const { fvsSectionUnlinked } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-tvuwev
/* {#ut-isi5vk} */ test( "renders unlinked test counts by file and in total", () => {
  expect( fvsSectionUnlinked({
    vaUnlinkedFile: [
      { sPath: "test/alpha.test.js", c: 2 },
      { sPath: "test/beta.test.js", c: 1 }
    ],
    cUnlinked: 3,
    cTestRead: 7
  })).toEqual([
    "test files with unlinked tests (2):\n"
      + "  test/alpha.test.js  2\n"
      + "  test/beta.test.js  1",
    "Unlinked tests: 3 of 7"
  ]);
});
