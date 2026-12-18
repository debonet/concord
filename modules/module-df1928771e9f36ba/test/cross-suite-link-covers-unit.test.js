"use strict";

const { fbLinkCoversTest } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-xsusri
/* {#ut-yhyozl} */ test( "counts only calls in the linked file that overlap the code region", () => {
  const aLink = {
    sPath: "test/unit/one.test.js",
    nRegionStart: 10,
    nRegionEnd: 20
  };

  expect( fbLinkCoversTest({
    vaCallTest: [
      { sPath: "test/unit/one.test.js", nStart: 9, nEnd: 11 },
      { sPath: "test/unit/one.test.js", nStart: 20, nEnd: 25 },
      { sPath: "packages/web/test/one.test.js", nStart: 12, nEnd: 14 }
    ]
  }, aLink )).toBe( true );
  expect( fbLinkCoversTest({
    vaCallTest: [
      { sPath: "test/unit/one.test.js", nStart: 1, nEnd: 10 },
      { sPath: "test/unit/one.test.js", nStart: 20, nEnd: 25 },
      { sPath: "packages/web/test/one.test.js", nStart: 12, nEnd: 14 }
    ]
  }, aLink )).toBe( false );
});
