"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader, faConfigForText } = require( "../scripts/concord-config.js" );
const { fWriteConcord, fsConcordJson } = require( "../../../../test/concord-fixture.js" );

const sDirFixture = path.join(
  __dirname, "..", "tmp", "concord-config-intent-directory-" + process.pid
);

const fResetFixture = ( aOverride ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fs.mkdirSync( sDirFixture, { recursive: true });
  fWriteConcord( sDirFixture, aOverride );
};

// @proves s-j06xe6
/* {#ut-0ldfua} */ test( "absent intent_directories defaults to an empty list", () => {
  fResetFixture({});
  const aConfig = new ConfigReader( sDirFixture ).faConfig();

  expect( aConfig.sProblem ).toBeNull();
  expect( aConfig.aConfig.dirs_intents ).toEqual([]);
});

// @proves s-ci3l4w
// @proves s-bd65u8
// @proves s-d4cr5r
/* {#ut-msioft} */ test(
  "intent_directories is optional and uses spec-directory path constraints",
  () => {
    const aAbsent = faConfigForText( fsConcordJson());
    expect( aAbsent.sProblem ).toBeNull();
    expect( aAbsent.aConfig.dirs_intents ).toBeUndefined();

    const aValid = faConfigForText(fsConcordJson({
      intent_directories: [ "packages/*/intent" ]
    }));
    expect( aValid.sProblem ).toBeNull();
    expect( aValid.aConfig.dirs_intents ).toEqual([ "packages/*/intent" ]);

    const aNotArray = faConfigForText(fsConcordJson({
      intent_directories: "packages/*/intent"
    }));
    expect( aNotArray.aConfig ).toBeNull();
    expect( aNotArray.sProblem ).toContain( "intent_directories" );

    const aInvalid = faConfigForText(fsConcordJson({
      intent_directories: [ "packages/intent*" ]
    }));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toContain( "intent_directories" );
  }
);
