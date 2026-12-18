"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  fApplyConfigSetupForInit, fvGuidanceDirectoriesForInit
} = require( "../scripts/concord-init-settings.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @spec specs/concord-process.md
// @proves s-9bq50s
/* {#ut-0jsywu} */ test( "init writes the default guidance directory setting", () => {
  expect( fvGuidanceDirectoriesForInit()).toEqual([ "guidance" ]);
});

// @proves s-qfk1yl
// @proves s-jkgs4z
// @proves s-z95m3j
/* {#ut-8bxlac} */ test( "init creates the configured guidance directory", () => {
  const sRoot = fs.mkdtempSync( path.join(
    sDirRepo, "tmp", "concord-init-guidance-create-"
  ));
  try{
    const sConfig = path.join( sRoot, "concord.json" );
    const aConfig = {
      name: "fixture",
      suites: [{ name: "root", directories: [ "test" ] }],
      test_directories: [ "test" ],
      intent_directories: [ "intent" ],
      guidance_directories: [ "guidance" ],
      languages: [ "javascript" ],
      read_directories: [ "." ],
      ignored_directories: [
        ".git", "node_modules", "tmp", "dist", "coverage"
      ],
      record_file: "test/interactive-passes.jsonl"
    };
    fApplyConfigSetupForInit(
      sRoot, sConfig, {
        aConfig, bConfigWrite: true,
        sTestDirCreate: "test", sIntentDirCreate: "intent",
        sGuidanceDirCreate: "guidance"
      }, fs.mkdirSync, fs.writeFileSync
    );
    expect( fs.existsSync( sConfig )).toBe( true );
    expect( JSON.parse( fs.readFileSync( sConfig, "utf8" ))).toEqual( aConfig );
    expect( fs.statSync( path.join( sRoot, "test" )).isDirectory())
      .toBe( true );
    expect( fs.statSync( path.join( sRoot, "intent" )).isDirectory())
      .toBe( true );
    expect( fs.statSync( path.join( sRoot, "guidance" )).isDirectory())
      .toBe( true );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
