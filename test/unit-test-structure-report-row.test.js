// @spec specs/concord-process.md
// @spec specs/artifact-markers.md
"use strict";

const { aListUnitTestStructureBad } = require(
  "../scripts/diagnostic-report-composition.js"
).faReportComposition();

// @proves s-3jeh04
// @proves s-xx7u73
/* {#ut-d6r4ja} */ test( "renders unit-test structure findings with their source location", () => {
  const aFinding = {
    sPath: "test/example.test.js",
    nLine: 18,
    sProblem: "unit test must identify exactly one implementation region"
  };

  expect( aListUnitTestStructureBad.nList ).toBe( 40 );
  expect( aListUnitTestStructureBad.sKey ).toBe( "vaUnitTestStructureBad" );
  expect( aListUnitTestStructureBad.fsLine( aFinding )).toBe(
    "test/example.test.js:18  unit test must identify exactly one implementation region"
  );
  expect( aListUnitTestStructureBad.faPlace( aFinding )).toBe( aFinding );
});
