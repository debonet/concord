"use strict";

const { faConfigForText } = require( "../../project-index/scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-tc24wl
/* {#it-abmao0} */ test( "spec_directories is optional", () => {
  const aConfig = faConfigForText( fsConcordJson({}));
  expect( aConfig.sProblem ).toBeNull();
  expect( aConfig.aConfig ).not.toBeNull();
});
