"use strict";

const { faConfigForText } = require( "../../project-index/scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-wm74ag
/* {#it-4yu0f8} */ test( "test_files is optional and accepts an empty or exact-path array", () => {
  const aOmitted = faConfigForText( fsConcordJson());
  expect( aOmitted.sProblem ).toBeNull();
  expect( aOmitted.aConfig.vsPathTest ).toEqual([]);

  const aEmpty = faConfigForText( fsConcordJson({ test_files: [] }));
  expect( aEmpty.sProblem ).toBeNull();
  expect( aEmpty.aConfig.vsPathTest ).toEqual([]);

  const aExplicit = faConfigForText( fsConcordJson({
    test_files: [ "test.js", "checks/check_working.js" ]
  }));
  expect( aExplicit.sProblem ).toBeNull();
  expect( aExplicit.aConfig.vsPathTest )
    .toEqual([ "test.js", "checks/check_working.js" ]);

  const aNotArray = faConfigForText( fsConcordJson({ test_files: "test.js" }));
  expect( aNotArray.aConfig ).toBeNull();
  expect( aNotArray.sProblem ).toContain( "test_files" );
});
