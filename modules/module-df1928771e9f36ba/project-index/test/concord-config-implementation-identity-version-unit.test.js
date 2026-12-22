"use strict";

const {
  faConfigForText,
  fsProblemImplementationIdentityVersion
} = require( "../scripts/concord-config.js" );
const { aConfigFixture } = require( "../../../../test/concord-fixture.js" );

// @proves s-1ndqsv
// @proves s-1okgj5
/* {#ut-x6cjbz} */ test( "implementation identity version is optional and accepts only version 1", () => {
  const faRead = ( xVersion ) => faConfigForText( JSON.stringify({
    ...aConfigFixture,
    implementation_identity_version: xVersion
  }));

  expect( faConfigForText( JSON.stringify( aConfigFixture )).sProblem )
    .toBeNull();
  expect( faRead( 1 ).sProblem ).toBeNull();
  [ 0, 2, -1, "1", null ].forEach(( xVersion ) => {
    expect( faRead( xVersion ).sProblem )
      .toContain( "implementation_identity_version" );
  });
});

/* {#ut-6dw2ay} */ test( "implementation identity version validator accepts only version 1", () => {
  expect( fsProblemImplementationIdentityVersion( 1 )).toBeNull();
  [ undefined, 0, 2, -1, "1", null ].forEach(( xVersion ) => {
    expect( fsProblemImplementationIdentityVersion( xVersion ))
      .toBe( "must be the supported implementation identity version 1" );
  });
});

// @proves s-4cw7ps
/* {#ut-mqekxn} */ test( "reading other settings preserves implementation_identity_version", () => {
  const aRead = faConfigForText( JSON.stringify({
    ...aConfigFixture,
    name: "Versioned fixture",
    implementation_identity_version: 1
  }));

  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.nImplementationIdentityVersion ).toBe( 1 );
  expect( aRead.aConfig.sName ).toBe( "Versioned fixture" );
});
