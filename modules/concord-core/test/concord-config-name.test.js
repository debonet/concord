"use strict";

const { faConfigForText } = require( "../../project-index/scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-am7qu4
/* {#it-6k5ewj} */ test( "project name must be a non-empty string", () => {
  const aNamed = faConfigForText( fsConcordJson({ name: "Fixture" }));
  const aWhitespace = faConfigForText( fsConcordJson({ name: " " }));

  expect( aNamed.sProblem ).toBeNull();
  expect( aWhitespace.sProblem ).toBeNull();
  [ "", null, 1, [], {} ].forEach(( xName ) => {
    const aRead = faConfigForText( fsConcordJson({ name: xName }));
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toBe( "concord.json: name is not a non-empty string" );
  });
});
