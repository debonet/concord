"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @proves s-p0hy2x
/* {#ut-z4lbou} */ test( "configured test paths must stay project-relative", () => {
  const aValid = faConfigForText( fsConcordJson({
    test_directories: [ "checks/unit" ],
    test_files: [ "checks/unit/example.test.js" ]
  }));
  expect( aValid.sProblem ).toBeNull();

  [
    [ "absolute directory", { test_directories: [ "/outside/tests" ]}, "test_directories" ],
    [ "Windows absolute file", { test_files: [ "C:\\outside\\test.js" ]}, "test_files" ],
    [ "parent directory segment", { test_directories: [ "checks/../outside" ]}, "test_directories" ],
    [ "escaping file path", { test_files: [ "../outside.test.js" ]}, "test_files" ],
    [ "backslash file path", { test_files: [ "checks\\test.js" ]}, "test_files" ]
  ].forEach(([ _sCase, aOverride, sMember ]) => {
    const aInvalid = faConfigForText( fsConcordJson( aOverride ));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toContain( sMember );
  });
});

// @proves s-4e02kl
/* {#ut-a8tp0r} */ test( "test_directories dot paths normalize to the project root", () => {
  [ ".", "./" ].forEach(( sPath ) => {
    const aConfig = faConfigForText( fsConcordJson({
      test_directories: [ sPath ]
    }));
    expect( aConfig.sProblem ).toBeNull();
    expect( aConfig.aConfig.vsDirTest ).toEqual([ "." ]);
  });
});

// @proves s-ucd6ya
/* {#ut-i33vyo} */ test( "explicit test_directories replace suite directories and default to them when absent", () => {
  const aExplicit = faConfigForText( fsConcordJson({
    test_directories: [ "checks/unit" ],
    suites: [ { name: "root", directories: [ "test" ]} ]
  }));
  expect( aExplicit.aConfig.vsDirTest ).toEqual([ "checks/unit" ]);

  const aDefault = faConfigForText( fsConcordJson({
    suites: [ { name: "root", directories: [ "test" ]} ]
  }));
  expect( aDefault.aConfig.vsDirTest ).toEqual([ "test" ]);
});

// @proves s-np5ty8
/* {#ut-r6dyqc} */ test( "equal canonical and legacy config keys are rejected", () => {
  const aConfig = faConfigForText( JSON.stringify({
    name: "Concord",
    sName: "Concord",
    spec_directories: [ "specs" ],
    read_directories: [ "specs" ],
    languages: [ "javascript" ],
    suites: [ { name: "root", directories: [ "test" ]} ]
  }));

  expect( aConfig.aConfig ).toBeNull();
  expect( aConfig.sProblem )
    .toBe( "concord.json: name conflicts with legacy key sName" );
});
