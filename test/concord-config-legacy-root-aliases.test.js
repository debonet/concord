"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );

const aConfigReadable = {
  name: "Fixture",
  suites: [ { name: "root", directories: [ "test" ]} ],
  languages: [ "javascript" ],
  read_directories: [ "scripts", "test" ],
  ignored_directories: [ "node_modules" ],
  record_file: "test/interactive-passes.jsonl",
  coverage: {
    runs: [ { name: "root", directory: "."} ],
    commands_before: [],
    source_directories: [ "scripts" ],
    review_file: "spec-coverage-review.md"
  }
};

const vaLegacyRootAliases = [
  [ "name", "sName", "Legacy fixture" ],
  [ "implementation_identity_version", "nImplementationIdentityVersion", 1 ],
  // `dirs_intents` has its own focused unit test below.
  [ "guidance_directories", "dirs_guidance", [ "guidance" ] ],
  [ "test_directories", "vsDirTest", [ "test" ] ],
  [ "test_files", "vsPathTest", [ "test/fixture.test.js" ] ],
  [ "suites", "vaSuite", [ { name: "root", directories: [ "test" ]} ] ],
  [ "languages", "vsLanguage", [ "javascript" ] ],
  [ "read_directories", "vsDirRead", [ "scripts", "test" ] ],
  [ "ignored_directories", "vsDirIgnored", [ "node_modules" ] ],
  [ "file_wide_relationship_exceptions", "vsPathFileWideExceptions",
    [ "scripts/concord-config.js" ] ],
  [ "record_file", "sPathRecord", "test/interactive-passes.jsonl" ],
  [ "observations_file", "sPathObservations", "observations.md" ],
  [ "rules_files", "vsPathRules", [ "AGENTS.md" ] ],
  [ "coverage", "aCoverage", {
    runs: [ { name: "root", directory: "."} ],
    commands_before: [],
    source_directories: [ "scripts" ],
    review_file: "spec-coverage-review.md"
  }]
];

// @proves s-se5t5i
// @proves s-jp5vdm
// @proves s-zar0m0
// @proves s-lu8ks3
// @proves s-axp77r
// @proves s-1rrgwe
// @proves s-yir92r
// @proves s-b6ub92
// @proves s-v91yy7
// @proves s-rdpdbw
// @proves s-yjs8mx
/* {#ut-dj65be} */ test.each( vaLegacyRootAliases )(
  "accepts legacy root key %s for canonical key %s",
  ( sCanonical, sLegacy, xValue ) => {
    const aInput = { ...aConfigReadable };
    delete aInput[ sCanonical ];
    aInput[ sLegacy ] = structuredClone( xValue );

    const aRead = faConfigForText( JSON.stringify( aInput ));

    expect( aRead.sProblem ).toBeNull();
    expect( aRead.aConfig ).toHaveProperty( sLegacy );
    if( sLegacy !== "vaSuite" && sLegacy !== "aCoverage" ){
      expect( aRead.aConfig[ sLegacy ]).toEqual( xValue );
    }
    expect( aRead.vaWarning ).toContainEqual({
      sLegacyPath: sLegacy, sCanonicalPath: sCanonical
    });
  }
);

// @proves s-yjs8mx
/* {#ut-09y1wb} */ test( "accepts dirs_specs as the legacy specification directory key", () => {
  const aInput = { ...aConfigReadable, dirs_specs: [ "specs" ] };
  delete aInput.spec_directories;

  const aRead = faConfigForText( JSON.stringify( aInput ));

  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.dirs_specs ).toEqual([ "specs" ]);
  expect( aRead.vaWarning ).toContainEqual({
    sLegacyPath: "dirs_specs", sCanonicalPath: "spec_directories"
  });
});

// @proves s-ijn7io
/* {#ut-8icu6p} */ test( "normalizes the legacy dirs_intents alias", () => {
  const aInput = { ...aConfigReadable, dirs_intents: [ "intent" ] };
  delete aInput.intent_directories;

  const aRead = faConfigForText( JSON.stringify( aInput ));

  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.dirs_intents ).toEqual([ "intent" ]);
  expect( aRead.vaWarning ).toContainEqual({
    sLegacyPath: "dirs_intents", sCanonicalPath: "intent_directories"
  });
});
