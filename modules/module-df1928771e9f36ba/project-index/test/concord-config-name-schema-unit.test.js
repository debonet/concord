"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @proves s-am7qu4
/* {#ut-el0ykg} */ test( "the config name field uses non-empty string validation", () => {
  expect( faConfigForText( fsConcordJson({ name: "Concord" })).sProblem )
    .toBeNull();
  expect( faConfigForText( fsConcordJson({ name: "" })).sProblem )
    .toBe( "concord.json: name is not a non-empty string" );
});

// @proves s-am7qu4
/* {#ut-alrymu} */ test( "the project name schema rejects values that are not non-empty strings", () => {
  [ "", null, 1, [], {} ].forEach(( xName ) => {
    const aRead = faConfigForText( fsConcordJson({ name: xName }));
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toBe( "concord.json: name is not a non-empty string" );
  });
});
