"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { aCoverageFixture, fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-kjbai1
/* {#ut-vf7m80} */ test( "coverage settings are optional", () => {
  const aRead = faConfigForText( fsConcordJson());
  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.aCoverage ).toBeUndefined();
});

// @proves s-6kb9rp
// @proves s-q7nlcz
// @proves s-gh2v4k
// @proves s-7wugmz
// @proves s-dyli1g
// @proves s-c8n4kp
// @proves s-5z7ahn
/* {#ut-cpqjq3} */ test( "coverage schema validates the object and every configured member", () => {
  const fRead = ( aCoverage ) => faConfigForText( fsConcordJson({
    coverage: aCoverage
  }));

  expect( fRead( aCoverageFixture ).sProblem ).toBeNull();
  expect( fRead({
    ...aCoverageFixture, source_directories: [ "packages/*/src" ]
  }).sProblem ).toBeNull();
  expect( fRead({
    ...aCoverageFixture, commands_before: []
  }).sProblem ).toBeNull();
  expect( fRead({
    ...aCoverageFixture, review_file: "reports/review.md"
  }).sProblem ).toBeNull();
  expect( fRead({
    ...aCoverageFixture, excluded_source_files: [ "scripts/jest-setup.js" ]
  }).sProblem ).toBeNull();

  [ null, true, []].forEach(( aCoverage ) => {
    expect( fRead( aCoverage ).sProblem ).toContain(
      "coverage is not a JSON object"
    );
  });
  expect( fRead({}).sProblem ).toContain( "coverage.runs is missing" );
  expect( fRead({ ...aCoverageFixture, runs: [] }).sProblem )
    .toContain( "coverage.runs" );
  expect( fRead({
    ...aCoverageFixture, commands_before: [ 4 ]
  }).sProblem ).toContain( "coverage.commands_before" );
  expect( fRead({
    ...aCoverageFixture, source_directories: [ "../outside" ]
  }).sProblem ).toContain( "coverage.source_directories" );
  expect( fRead({
    ...aCoverageFixture, review_file: "../outside/review.md"
  }).sProblem ).toContain( "coverage.review_file" );
  expect( fRead({
    ...aCoverageFixture, excluded_source_files: [ "../outside.js" ]
  }).sProblem ).toContain( "coverage.excluded_source_files" );
  expect( fRead({
    ...aCoverageFixture, excluded_source_files: [ "src/*.js" ]
  }).sProblem ).toContain( "coverage.excluded_source_files" );
  expect( fRead({
    ...aCoverageFixture, excluded_source_files: [ "src/a.js", "src/a.js" ]
  }).sProblem ).toContain( "coverage.excluded_source_files" );
  expect( fRead({
    ...aCoverageFixture, environment_variables: [ "API_MODE", "TOKEN_2" ]
  }).sProblem ).toBeNull();
  expect( fRead({
    ...aCoverageFixture, environment_variables: [ "API_MODE", "API_MODE" ]
  }).sProblem ).toContain( "coverage.environment_variables" );
  expect( fRead({
    ...aCoverageFixture, environment_variables: [ "not-valid" ]
  }).sProblem ).toContain( "coverage.environment_variables" );
  expect( fRead({
    ...aCoverageFixture, environment_variables: "API_MODE"
  }).sProblem ).toContain( "coverage.environment_variables" );
  expect( fRead({
    ...aCoverageFixture, excluded_source_files: "src/a.js"
  }).sProblem ).toContain( "coverage.excluded_source_files" );
});

// @proves s-3zm4so
// @proves s-pyrun1
// @proves s-n7g8m3
/* {#ut-cph1oy} */ test( "coverage runs require a name and project-relative directory and allow supported runners", () => {
  const fCheck = ( aRun ) => faConfigForText( fsConcordJson({
    coverage: { ...aCoverageFixture, runs: [ aRun ]}
  }));

  expect( fCheck({ name: "root", directory: "." }).sProblem ).toBeNull();
  expect( fCheck({ name: "web", directory: "packages/web" }).sProblem )
    .toBeNull();
  expect( fCheck({ name: "root", directory: ".", runner: "bash" }).sProblem )
    .toBeNull();
  expect( fCheck({ name: "python", directory: "test", runner: "pytest" }).sProblem )
    .toBeNull();

  [
    [ {}, "coverage.runs[0].name" ],
    [ { directory: "." }, "coverage.runs[0].name" ],
    [ { name: "root" }, "coverage.runs[0].directory" ],
    [ { name: 3, directory: "." }, "coverage.runs[0].name" ],
    [ { name: "root", directory: "../outside" }, "coverage.runs[0].directory" ],
    [ { name: "root", directory: ".", runner: "jest" }, "coverage.runs[0].runner" ]
  ].forEach(([ aRun, sProblem ]) => {
    expect( fCheck( aRun ).sProblem ).toContain( sProblem );
  });
});
