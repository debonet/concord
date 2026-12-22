"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { aCoverageFixture, fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @spec specs/concord-process.md
// @proves s-qfibyy
/* {#ut-di5a86} */ test( "legacy suite keys are accepted and reported", () => {
  const aInput = JSON.parse( fsConcordJson({
    suites: [{ sName: "root", vsDir: [ "test" ]}]
  }));

  const aRead = faConfigForText( JSON.stringify( aInput ));

  expect( aRead.sProblem ).toBeNull();
  expect( aRead.vaWarning.map(( aWarning ) => aWarning.sLegacyPath )).toEqual([
    "suites[0].sName", "suites[0].vsDir"
  ]);
});

// @spec specs/concord-process.md
// @proves s-qrfqw2
/* {#ut-yqvrk4} */ test( "legacy coverage keys are accepted and reported", () => {
  const aCoverage = { ...aCoverageFixture };
  delete aCoverage.runs;
  delete aCoverage.commands_before;
  delete aCoverage.source_directories;
  delete aCoverage.review_file;
  const aInput = JSON.parse( fsConcordJson({
    coverage: {
      ...aCoverage,
      vaRun: [{ name: "root", directory: ".", runner: "bash" }],
      vsCommandBefore: [],
      vsDirSource: [ "scripts" ],
      sPathReview: "spec-coverage-review.md"
    }
  }));

  const aRead = faConfigForText( JSON.stringify( aInput ));

  expect( aRead.sProblem ).toBeNull();
  expect( aRead.vaWarning.map(( aWarning ) => aWarning.sLegacyPath )).toEqual([
    "coverage.vaRun", "coverage.vsCommandBefore", "coverage.vsDirSource",
    "coverage.sPathReview"
  ]);
});
