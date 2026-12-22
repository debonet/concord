"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader } = require( "../scripts/concord-config.js" );
const { fWriteConcord } = require( "../../../../test/concord-fixture.js" );

const sDirFixture = path.join(
  __dirname, "..", "tmp", "config-reader-legacy-warning-" + process.pid
);

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-ulp42m
// @proves s-tafb01
// @proves s-36656r
/* {#ut-1qudrm} */ test( "ConfigReader emits one exact warning per legacy key and keeps the config valid", () => {
  fs.mkdirSync( path.join( sDirFixture, "test" ), { recursive: true });
  fs.mkdirSync( path.join( sDirFixture, "specs" ), { recursive: true });
  fWriteConcord( sDirFixture, {
    name: undefined,
    sName: "Fixture",
    dirs_specs: [ "specs" ]
  });
  const fWriteErr = jest.spyOn( process.stderr, "write" )
    .mockImplementation(() => true);
  let aRead;
  let vsWarning;
  try{
    aRead = new ConfigReader( sDirFixture ).faConfig();
    vsWarning = fWriteErr.mock.calls.map(([ sText ]) => sText);
  }
  finally{
    fWriteErr.mockRestore();
  }

  expect( vsWarning ).toEqual([
    "concord.json: sName is deprecated; use name "
      + "(see specs/concord-process.md#the-settings-file)\n",
    "concord.json: dirs_specs is deprecated; use spec_directories "
      + "(see specs/concord-process.md#the-settings-file)\n"
  ]);
  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.sName ).toBe( "Fixture" );
});
