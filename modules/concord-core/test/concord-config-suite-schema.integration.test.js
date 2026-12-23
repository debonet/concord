"use strict";

const { faConfigForText } = require( "../../project-index/scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-i0n88z
// @proves s-omxrw6
/* {#it-dth3de} */ test( "suite lists reject duplicate names", () => {
  const aInvalid = faConfigForText( fsConcordJson({ suites: [
    { name: "unit", directories: [ "test" ]},
    { name: "unit", directories: [ "integration" ]}
  ]}));
  expect( aInvalid.aConfig ).toBeNull();
  expect( aInvalid.sProblem ).toContain( "suites names one name twice" );

  const aEmpty = faConfigForText( fsConcordJson({ suites: [] }));
  expect( aEmpty.aConfig ).toBeNull();
  expect( aEmpty.sProblem ).toContain( "suites" );
});
