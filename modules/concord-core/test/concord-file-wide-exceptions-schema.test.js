"use strict";

const { faConfigForText } = require( "../../project-index/scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-8e5lcx
/* {#it-y8qn4k} */ test( "file-wide exceptions require exact project-relative paths", () => {
  const aValid = faConfigForText( fsConcordJson({
    file_wide_relationship_exceptions: [ "site/CNAME" ]
  }));
  expect( aValid.sProblem ).toBeNull();

  [
    [],
    "site/CNAME",
    [ "/outside/CNAME" ],
    [ "../outside/CNAME" ],
    [ "site/../CNAME" ],
    [ "site/*" ],
    [ "site\\CNAME" ]
  ].forEach(( vsPath ) => {
    const aInvalid = faConfigForText( fsConcordJson({
      file_wide_relationship_exceptions: vsPath
    }));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toContain( "file_wide_relationship_exceptions" );
  });
});
