"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @proves s-wu6tv6
/* {#ut-5jhl6x} */ test( "record_file must be a project-relative path", () => {
  const aValid = faConfigForText( fsConcordJson({
    record_file: "checks/verdicts.jsonl"
  }));
  expect( aValid.sProblem ).toBeNull();
  expect( aValid.aConfig.sPathRecord ).toBe( "checks/verdicts.jsonl" );

  [
    "/outside/record.jsonl",
    "C:\\outside\\record.jsonl",
    "../outside/record.jsonl",
    "checks/../outside/record.jsonl"
  ].forEach(( sPath ) => {
    const aInvalid = faConfigForText( fsConcordJson({ record_file: sPath }));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toContain( "record_file" );
  });
});
