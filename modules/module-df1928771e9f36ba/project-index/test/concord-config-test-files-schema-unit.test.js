"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @proves s-wm74ag
/* {#ut-beqz9q} */ test( "test_files accepts optional empty or exact project paths", () => {
  const aOmitted = faConfigForText( fsConcordJson());
  expect( aOmitted.sProblem ).toBeNull();
  expect( aOmitted.aConfig.vsPathTest ).toEqual([]);

  const aEmpty = faConfigForText( fsConcordJson({ test_files: [] }));
  expect( aEmpty.sProblem ).toBeNull();
  expect( aEmpty.aConfig.vsPathTest ).toEqual([]);

  const aExact = faConfigForText( fsConcordJson({
    test_files: [ "test.js", "checks/check_working.js" ]
  }));
  expect( aExact.sProblem ).toBeNull();
  expect( aExact.aConfig.vsPathTest )
    .toEqual([ "test.js", "checks/check_working.js" ]);

  const aNotArray = faConfigForText( fsConcordJson({ test_files: "test.js" }));
  expect( aNotArray.aConfig ).toBeNull();
  expect( aNotArray.sProblem ).toContain( "test_files" );

  const aPattern = faConfigForText( fsConcordJson({
    test_files: [ "test/*.test.js" ]
  }));
  expect( aPattern.aConfig ).toBeNull();
  expect( aPattern.sProblem ).toContain( "test_files" );

  const aOutside = faConfigForText( fsConcordJson({
    test_files: [ "../outside.test.js" ]
  }));
  expect( aOutside.aConfig ).toBeNull();
  expect( aOutside.sProblem ).toContain( "test_files" );
});
