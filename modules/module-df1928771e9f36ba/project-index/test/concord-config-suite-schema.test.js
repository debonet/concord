"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @proves s-usekkl
/* {#ut-g70c8y} */ test.each([ null, [], "unit" ])(
  "suite entries must be objects: %p", ( xSuite ) => {
    const aInvalid = faConfigForText( fsConcordJson({ suites: [ xSuite ]}));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toContain( "suites[0]" );
    expect( aInvalid.sProblem ).toContain( "is not a JSON object" );
  }
);

// @proves s-omxrw6
/* {#ut-8pr5yp} */ test( "suite names must be unique", () => {
  const aInvalid = faConfigForText( fsConcordJson({ suites: [
    { name: "unit", directories: [ "test" ]},
    { name: "unit", directories: [ "integration" ]}
  ]}));
  expect( aInvalid.aConfig ).toBeNull();
  expect( aInvalid.sProblem ).toContain( "suites names one name twice" );
});

// @proves s-i0n88z
/* {#ut-lexob6} */ test( "suite lists must be non-empty", () => {
  const aValid = faConfigForText( fsConcordJson({ suites: [
    { name: "unit", directories: [ "test" ]}
  ]}));
  expect( aValid.aConfig ).not.toBeNull();

  const aEmpty = faConfigForText( fsConcordJson({ suites: [] }));
  expect( aEmpty.aConfig ).toBeNull();
  expect( aEmpty.sProblem ).toContain( "non-empty array" );
});
