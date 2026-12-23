"use strict";

const fs = require( "node:fs" );
const path = require( "node:path" );
const { ConfigReader, faConfigForText } = require( "../../project-index/scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( process.cwd(), "tmp", "concord-config-invalid-reader-integration-" )
);

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-bglnq0
/* {#it-s0ivw8} */ test( "the settings reader rejects observations files under spec directories", () => {
  fs.rmSync( path.join( sDirRoot, "concord.json" ), {
    recursive: true, force: true
  });
  fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "concord.json" ), JSON.stringify({
    name: "Fixture",
    suites: [ { name: "root", directories: [ "test" ]} ],
    languages: [ "javascript" ],
    read_directories: [ "scripts", "test" ],
    ignored_directories: [ "node_modules" ],
    record_file: "test/interactive-passes.jsonl",
    spec_directories: [ "specs" ],
    observations_file: "specs/observations.md"
  }));
  const aRead = new ConfigReader( sDirRoot ).faConfig();

  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem )
    .toBe( "concord.json: observations_file lies under specs/" );
});

// @proves s-y64nb6
/* {#it-g54r52} */ test( "the settings parser reports the invalid member and its problem", () => {
  const aRead = faConfigForText( fsConcordJson({ name: 3 }));

  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toBe( "concord.json: name is not a non-empty string" );
});
