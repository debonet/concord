"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader, faConfigForText } = require( "../../project-index/scripts/concord-config.js" );
const { fWriteConcord, fsConcordJson } = require( "../../../test/concord-fixture.js" );

const sDirFixture = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "concord-config-intent-directory-integration-" + process.pid
);

const fResetFixture = ( aOverride ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fs.mkdirSync( sDirFixture, { recursive: true });
  fWriteConcord( sDirFixture, aOverride );
};

// @proves s-ci3l4w
/* {#it-aclyp9} */ test( "intent_directories may be omitted from the config schema", () => {
  const aRead = faConfigForText( fsConcordJson());

  expect( aRead.sProblem ).toBeNull();
  expect( Object.hasOwn( aRead.aConfig, "dirs_intents" )).toBe( false );
});

// @proves s-d4cr5r
// @proves s-j06xe6
/* {#it-rxxll0} */ test(
  "intent directory resolution honors configured globs and an absent setting",
  () => {
    fResetFixture({
      dirs_intents: [ "packages/*/intent" ],
      observations_file: "packages/alpha/intent/observations.md"
    });
    fs.mkdirSync(
      path.join( sDirFixture, "packages", "alpha", "intent" ),
      { recursive: true }
    );

    const aConfigured = new ConfigReader( sDirFixture ).faConfig();
    expect( aConfigured.sProblem ).toContain(
      "observations_file lies under packages/alpha/intent/"
    );

    fResetFixture({ observations_file: "intent/observations.md" });
    fs.mkdirSync( path.join( sDirFixture, "intent" ), { recursive: true });

    const aAbsent = new ConfigReader( sDirFixture ).faConfig();
    expect( aAbsent.sProblem ).toBeNull();
    expect( aAbsent.aConfig.dirs_intents ).toEqual([]);
  }
);

// @proves s-j06xe6
// @proves s-d4cr5r
// @proves s-ci3l4w
/* {#it-58xddk} */ test(
  "intent directory resolution handles absent, glob, and literal patterns",
  () => {
    fResetFixture({});
    const aAbsent = new ConfigReader( sDirFixture ).faConfig();
    expect( aAbsent.sProblem ).toBeNull();
    expect( aAbsent.aConfig.dirs_intents ).toEqual([]);

    fResetFixture({ intent_directories: [ "packages/*/intent" ] });
    fs.mkdirSync(
      path.join( sDirFixture, "packages", "alpha", "intent" ),
      { recursive: true }
    );
    const aGlob = new ConfigReader( sDirFixture ).faConfig();
    expect( aGlob.sProblem ).toBeNull();
    expect( aGlob.aConfig.dirs_intents ).toEqual([ "packages/*/intent" ]);

    fResetFixture({ intent_directories: [ "intent" ] });
    fs.mkdirSync( path.join( sDirFixture, "intent" ), { recursive: true });
    const aLiteral = new ConfigReader( sDirFixture ).faConfig();
    expect( aLiteral.sProblem ).toBeNull();
    expect( aLiteral.aConfig.dirs_intents ).toEqual([ "intent" ]);

    fResetFixture({ intent_directories: [ "missing" ] });
    const aMissing = new ConfigReader( sDirFixture ).faConfig();
    expect( aMissing.aConfig ).toBeNull();
    expect( aMissing.sProblem ).toContain(
      "intent_directories literal pattern does not name an existing directory"
    );
  }
);

// @proves s-ijn7io
/* {#it-9m2gbh} */ test(
  "legacy intent directories survive config loading and default to an empty list",
  () => {
    fResetFixture({ dirs_intents: [ "intent" ] });
    fs.mkdirSync( path.join( sDirFixture, "intent" ), { recursive: true });

    const aConfigured = new ConfigReader( sDirFixture ).faConfig();
    expect( aConfigured.sProblem ).toBeNull();
    expect( aConfigured.aConfig.dirs_intents ).toEqual([ "intent" ]);

    fResetFixture({});
    const aAbsent = new ConfigReader( sDirFixture ).faConfig();
    expect( aAbsent.sProblem ).toBeNull();
    expect( aAbsent.aConfig.dirs_intents ).toEqual([]);
  }
);
