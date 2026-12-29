const fs = require( "node:fs" );
const path = require( "node:path" );
const { ConfigReader, faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( process.cwd(), "tmp", "concord-config-invalid-reader-" )
);

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-bglnq0
// @proves s-05w2v7
/* {#ut-k4dc6d} */ test.each([
  [ "the spec directory itself", "specs", "spec_directories",
    [ "specs" ], "specs/", "specs" ],
  [ "a nested spec directory", "docs/requirements/observations.md",
    "spec_directories", [ "specs", "docs/requirements" ],
    "docs/requirements/", "docs/requirements" ],
  [ "an intent directory", "intent/observations.md", "intent_directories",
    [ "intent" ], "intent/", "intent" ],
  [ "a guidance directory", "guidance/observations.md",
    "guidance_directories", [ "guidance" ], "guidance/", "guidance" ],
  [ "a glob-matched intent directory",
    "packages/alpha/intent/observations.md", "intent_directories",
    [ "packages/*/intent" ], "packages/alpha/intent/",
    "packages/alpha/intent" ],
  [ "the legacy observations_file alias", "specs/observations.md",
    "spec_directories", [ "specs" ], "specs/", "specs", "legacy" ],
  [ "an observations file outside content directories", "notes/observations.md",
    "spec_directories", [ "specs" ], null, null ]
])( "the settings reader validates observations path containment: %s", (
  _sDescription, sObservations, sDirectoryKey, vsDirectories,
  sExpectedRoot, sDirectoryToCreate, sKey = "current"
) => {
  fs.rmSync( path.join( sDirRoot, "concord.json" ), {
    recursive: true, force: true
  });
  if( sDirectoryToCreate ){
    fs.mkdirSync( path.join( sDirRoot, sDirectoryToCreate ), {
      recursive: true
    });
  }
  fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
  const aConfig = {
    name: "Fixture",
    suites: [ { name: "root", directories: [ "test" ]} ],
    languages: [ "javascript" ],
    read_directories: [ "scripts", "test" ],
    ignored_directories: [ "node_modules" ],
    record_file: "test/interactive-passes.jsonl",
    [ sDirectoryKey ]: vsDirectories
  };
  if( sKey === "legacy" ){
    aConfig.sPathObservations = sObservations;
  }else{
    aConfig.observations_file = sObservations;
  }
  fs.writeFileSync(
    path.join( sDirRoot, "concord.json" ), JSON.stringify( aConfig )
  );
  const aRead = new ConfigReader( sDirRoot ).faConfig();

  if( sExpectedRoot === null ){
    expect( aRead.sProblem ).toBeNull();
    expect( aRead.aConfig ).not.toBeNull();
  }else{
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toBe(
      "concord.json: observations_file lies under " + sExpectedRoot
    );
  }
});

// @proves s-6qvfw8
/* {#ut-i1ln6x} */ test( "the settings reader returns a parse problem before command handling", () => {
  fs.writeFileSync( path.join( sDirRoot, "concord.json" ), "{ not json\n" );
  const aRead = new ConfigReader( sDirRoot ).faConfig();

  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toContain( "concord.json is not one JSON object" );
});

// @proves s-hm6w7v
/* {#ut-6gmob6} */ test( "the settings reader returns an invalid explicit test-file path", () => {
  fs.writeFileSync(
    path.join( sDirRoot, "concord.json" ),
    fsConcordJson({ test_files: [ "test/missing.test.js" ]})
  );
  const aRead = new ConfigReader( sDirRoot ).faConfig();

  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toBe(
    "concord.json: test_files path does not name a regular file in a "
      + "configured language: test/missing.test.js"
  );
});

// @proves s-znxg52
/* {#ut-eryfig} */ test( "the settings reader reports an unreadable config path", () => {
  fs.rmSync( path.join( sDirRoot, "concord.json" ), { force: true });
  fs.mkdirSync( path.join( sDirRoot, "concord.json" ));
  const aRead = new ConfigReader( sDirRoot ).faConfig();

  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toBe( "concord.json cannot be read" );
});

// @proves s-2fs4an
// @proves s-si50ho
/* {#ut-g7i4yf} */ test( "the settings reader reports a missing config file before command handling", () => {
  fs.rmSync( path.join( sDirRoot, "concord.json" ), {
    recursive: true, force: true
  });
  const aRead = new ConfigReader( sDirRoot ).faConfig();

  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toBe(
    "concord.json is missing from the working directory; this project is not "
      + "initialized for Concord. "
      + "To initialize it, run `concord init` from the project root. It creates "
      + "the project settings and baseline integration; review any conflicts "
      + "or failures it reports."
  );
});
