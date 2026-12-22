"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { aConfigFixture } = require( "../../../../test/concord-fixture.js" );

// @proves s-zstgty
// @proves s-z2z2j1
// @proves s-y64nb6
/* {#ut-0w1hi1} */ test( "config text parser requires one object and reports the invalid member", () => {
  const aValid = faConfigForText( JSON.stringify( aConfigFixture ));
  expect( aValid.sProblem ).toBeNull();

  [ "[]", "null", "1", '"text"', "true", "{" ].forEach(( sText ) => {
    const aRead = faConfigForText( sText );
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toBe( "concord.json is not one JSON object" );
  });

  const aInvalid = faConfigForText( JSON.stringify({
    ...aConfigFixture, name: 3
  }));
  expect( aInvalid.aConfig ).toBeNull();
  expect( aInvalid.sProblem )
    .toBe( "concord.json: name is not a non-empty string" );

  const aUnknown = faConfigForText( JSON.stringify({
    ...aConfigFixture, unexpected: true
  }));
  expect( aUnknown.aConfig ).toBeNull();
  expect( aUnknown.sProblem )
    .toBe( "concord.json: unexpected is not a member Concord names" );
});
