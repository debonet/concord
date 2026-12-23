"use strict";

const { faConfigForText } = require( "../../project-index/scripts/concord-config.js" );
const { aCoverageFixture, fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-q7nlcz
// @proves s-gh2v4k
// @proves s-dyli1g
/* {#it-t1wza9} */ test( "coverage settings accept the declared shape and reject invalid members", () => {
  expect( faConfigForText( fsConcordJson({
    coverage: aCoverageFixture
  })).sProblem ).toBeNull();

  [
    [ "coverage.runs", { ...aCoverageFixture, runs: []}],
    [ "coverage.commands_before", { ...aCoverageFixture, commands_before: "npm test"}],
    [ "coverage.source_directories", {
      ...aCoverageFixture, source_directories: [ "../outside" ]
    }],
    [ "coverage.review_file", { ...aCoverageFixture, review_file: "../review.md"}],
    [ "coverage.runs[0].runner", {
      ...aCoverageFixture,
      runs: [{ name: "root", directory: ".", runner: "python" }]
    }]
  ].forEach(([ sMember, aCoverage ]) => {
    const aResult = faConfigForText( fsConcordJson({ coverage: aCoverage }));
    expect( aResult.aConfig ).toBeNull();
    expect( aResult.sProblem ).toContain( sMember );
  });
});
