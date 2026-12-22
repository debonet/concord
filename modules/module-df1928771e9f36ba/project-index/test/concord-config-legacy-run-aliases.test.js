"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { aCoverageFixture, fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @spec specs/concord-process.md
// @proves s-wfarvc
/* {#ut-axulty} */ test( "legacy coverage run members normalize to their current names", () => {
  const aInput = JSON.parse( fsConcordJson({
    coverage: {
      ...aCoverageFixture,
      runs: [{ sName: "root", sDirRun: ".", sRunner: "bash" }]
    }
  }));

  const aRead = faConfigForText( JSON.stringify( aInput ));

  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.aCoverage.vaRun ).toEqual([
    { sName: "root", sDirRun: ".", sRunner: "bash" }
  ]);
  expect( aRead.vaWarning.map(( aWarning ) => aWarning.sLegacyPath )).toEqual([
    "coverage.runs[0].sName",
    "coverage.runs[0].sDirRun",
    "coverage.runs[0].sRunner"
  ]);
});
