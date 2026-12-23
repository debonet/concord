"use strict";

const { fsSectionLegacyTestUnits } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-35xfrz
/* {#ut-gx9em9} */ test( "formats the source location, region, and legacy unit target", () => {
  expect( fsSectionLegacyTestUnits([
    {
      sPath: "src/entry.js", nLine: 9,
      nSourceStartLine: 12, nSourceEndLine: 15,
      sTarget: "test/entry.test.js#tu-abc123"
    }
  ])).toBe(
    "legacy location-based tested-by links (1):\n"
      + "  src/entry.js:9  lines 12-14  @tested-by test/entry.test.js#tu-abc123"
  );
  expect( fsSectionLegacyTestUnits([]))
    .toBe( "legacy location-based tested-by links (0):" );
});
