"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sRoot = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "concord-config-guidance-pattern-" + process.pid
);

afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-heb3sm
/* {#it-mpty2o} */ test( "guidance directories accept project-relative glob patterns", () => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.mkdirSync( path.join( sRoot, "guidance", "team" ), { recursive: true });
  fWriteConcord( sRoot, { guidance_directories: [ "guidance/*" ]});

  const aRead = new ConfigReader( sRoot ).faConfig();

  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.dirs_guidance ).toEqual([ "guidance/*" ]);
});

// @proves s-heb3sm
/* {#it-hslud6} */ test( "guidance directory patterns allow unmatched globs and reject missing literal directories", () => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fWriteConcord( sRoot, { guidance_directories: [ "guidance/*" ]});

  const aGlob = new ConfigReader( sRoot ).faConfig();

  expect( aGlob.sProblem ).toBeNull();

  fs.rmSync( sRoot, { recursive: true, force: true });
  fWriteConcord( sRoot, {
    guidance_directories: [ "guidance/missing" ]
  });

  const aMissing = new ConfigReader( sRoot ).faConfig();

  expect( aMissing.aConfig ).toBeNull();
  expect( aMissing.sProblem ).toContain(
    "guidance_directories literal pattern does not name an existing"
  );
});

// @proves s-sj3jyi
/* {#it-f3j4cb} */ test( "guidance directories default to an empty list", () => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.mkdirSync( sRoot, { recursive: true });
  fWriteConcord( sRoot, {});

  const aRead = new ConfigReader( sRoot ).faConfig();

  expect( aRead.sProblem ).toBeNull();
  expect( aRead.aConfig.dirs_guidance ).toEqual([]);
});
