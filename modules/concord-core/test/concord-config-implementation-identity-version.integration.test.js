"use strict";

const { faConfigForText } = require( "../../project-index/scripts/concord-config.js" );
const { aConfigFixture } = require( "../../../test/concord-fixture.js" );

// @proves s-1okgj5
/* {#it-2sa81m} */ test( "implementation identity version accepts only supported version 1", () => {
  const faRead = ( xVersion ) => faConfigForText( JSON.stringify({
    ...aConfigFixture,
    implementation_identity_version: xVersion
  }));

  expect( faRead( 1 ).sProblem ).toBeNull();
  [ 0, 2, -1, "1", null ].forEach(( xVersion ) => {
    expect( faRead( xVersion ).sProblem )
      .toContain( "implementation_identity_version" );
  });
});
