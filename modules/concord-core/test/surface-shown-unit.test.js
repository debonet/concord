"use strict";

const { fsSurfaceShown } = require(
  "../scripts/diagnostic-report-composition.js"
).faReportComposition();

// @spec specs/artifact-model.md
// @proves s-efoflb
/* {#ut-7c0lwv} */ test( "prints a valid surface label and omits a missing label", () => {
  expect( fsSurfaceShown({ sSurface: "browser" })).toBe( "  surface=browser" );
  expect( fsSurfaceShown({ sSurface: null })).toBe( "" );
});
