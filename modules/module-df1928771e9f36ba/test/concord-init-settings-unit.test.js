"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faConfigSetupForInit } = require( "../scripts/concord-init-settings.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const fsProject = ( sLabel ) => fs.mkdtempSync( path.join(
  sDirRepo, "tmp/concord-init-main-" + sLabel + "-"
));
const fbDirectoryForTest = ( sPath ) => {
  try{
    return fs.statSync( sPath ).isDirectory();
  } catch( xError ){
    return false;
  }
};

// @proves s-qfk1yl
// @proves s-jkgs4z
// @proves s-9bq50s
/* {#ut-1xonsp} */ test( "init plans generated settings and directories", () => {
  const sRoot = fsProject( "generated-settings" );
  try{
    const aSetup = faConfigSetupForInit({
      sRoot,
      sConfig: path.join( sRoot, "concord.json" ),
      aPackage: { name: "generated-project" },
      vsPathFile: [],
      fExists: fs.existsSync,
      fRead: fs.readFileSync,
      fIsDirectory: fbDirectoryForTest,
      fLanguagesForFiles: () => [ "javascript" ]
    });
    expect( aSetup.aConfig ).toMatchObject({
      name: "generated-project",
      suites: [{ name: "root", directories: [ "test" ] }],
      test_directories: [ "test" ],
      intent_directories: [ "intent" ],
      guidance_directories: [ "guidance" ],
      languages: [ "javascript" ],
      read_directories: [ "." ],
      ignored_directories: [
        ".git", "node_modules", "tmp", "dist", "coverage"
      ]
    });
    expect( aSetup.bConfigWrite ).toBe( true );
    expect( aSetup.sTestDirCreate ).toBe( "test" );
    expect( aSetup.sIntentDirCreate ).toBe( "intent" );
    expect( aSetup.sGuidanceDirCreate ).toBe( "guidance" );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-jkgs4z
// @proves s-d0kwzd
/* {#ut-lf8q2z} */ test( "init preserves existing generated-settings declarations", () => {
  const sRoot = fsProject( "existing-settings" );
  try{
    const aConfig = {
      name: "existing-project",
      custom_setting: "keep",
      intent_directories: [ "intent", "domain-intent" ],
      guidance_directories: [ "guidance", "guidance/team" ]
    };
    fs.writeFileSync( path.join( sRoot, "concord.json" ),
      JSON.stringify( aConfig, null, 2 ) + "\n" );
    const aSetup = faConfigSetupForInit({
      sRoot,
      sConfig: path.join( sRoot, "concord.json" ),
      aPackage: null,
      vsPathFile: [],
      fExists: fs.existsSync,
      fRead: fs.readFileSync,
      fIsDirectory: fbDirectoryForTest,
      fLanguagesForFiles: () => [ "javascript" ]
    });
    expect( aSetup.aConfig ).toMatchObject( aConfig );
    expect( aSetup.bConfigWrite ).toBe( false );
    expect( aSetup.sIntentDirCreate ).toBe( null );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
