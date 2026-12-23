"use strict";

const { faConfigForText } = require( "../../project-index/scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-re769l
// @proves s-bpzckm
/* {#it-57syfq} */ test( "read and ignored directories must be string arrays", () => {
  const aValid = faConfigForText( fsConcordJson({
    read_directories: [ "src", "packages/*" ],
    ignored_directories: [ "vendor", "generated" ]
  }));
  expect( aValid.sProblem ).toBeNull();
  expect( aValid.aConfig.vsDirRead ).toEqual([ "src", "packages/*" ]);
  expect( aValid.aConfig.vsDirIgnored ).toEqual([ "vendor", "generated" ]);

  [
    { read_directories: "src" },
    { read_directories: [ "" ] },
    { ignored_directories: "vendor" },
    { ignored_directories: [ "" ] }
  ].forEach(( aOverride ) => {
    const aInvalid = faConfigForText( fsConcordJson( aOverride ));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toMatch( /read_directories|ignored_directories/ );
  });
});
