"use strict";

const { fsSectionSideFiles } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-v7ww36
/* {#ut-glzv6w} */ test( "reports unread sidecars with their path and reason", () => {
  expect( fsSectionSideFiles([
    { sPath: "src/missing.json.concord", sState: "absent" },
    { sPath: "src/nested.concord.concord", sState: "side file" }
  ])).toBe([
    "side files that are not read (2):",
    "  src/missing.json.concord  (absent)",
    "  src/nested.concord.concord  (side file)"
  ].join( "\n" ));

  expect( fsSectionSideFiles([])).toBe( "side files that are not read (0):" );
});
