"use strict";

const path = require( "path" );

// @implements s-9bq50s
// #im-efa5914a
// @tested-by #ut-0jsywu
const fvGuidanceDirectoriesForInit = () => [ "guidance" ];

// @implements s-qfk1yl
// @implements s-jkgs4z
// @implements s-9bq50s
// @implements s-d0kwzd
// #im-a39655a3
// @tested-by #ut-1xonsp
// @tested-by #ut-lf8q2z
const faConfigSetupForInit = ({
  sRoot, sConfig, aPackage, vsPathFile, fExists, fRead, fIsDirectory,
  fLanguagesForFiles
}) => {
  let aConfig = null;
  const bConfigWrite = !fExists( sConfig );
  let sTestDirCreate = null;
  let sIntentDirCreate = null;
  let sGuidanceDirCreate = null;
  const vsChange = [];
  const vsProblem = [];
  if( bConfigWrite ){
    const sExistingTestDir = [ "test", "tests" ].find(( sDir ) => (
      fIsDirectory( path.join( sRoot, sDir ))
    ));
    const sTestDir = sExistingTestDir
      || ( fExists( path.join( sRoot, "test" )) ? "." : "test" );
    const sTestPath = path.join( sRoot, sTestDir );
    if( sTestDir !== "." && !fIsDirectory( sTestPath )){
      sTestDirCreate = sTestDir;
      vsChange.push( "created " + sTestDir + "/" );
    }
    const sIntentPath = path.join( sRoot, "intent" );
    if( fExists( sIntentPath ) && !fIsDirectory( sIntentPath )){
      vsProblem.push( "intent exists but is not a directory" );
    } else if( !fExists( sIntentPath )){
      sIntentDirCreate = "intent";
      vsChange.push( "created intent/" );
    }
    const sGuidancePath = path.join( sRoot, "guidance" );
    if( fExists( sGuidancePath ) && !fIsDirectory( sGuidancePath )){
      vsProblem.push( "guidance exists but is not a directory" );
    } else if( !fExists( sGuidancePath )){
      sGuidanceDirCreate = "guidance";
      vsChange.push( "created guidance/" );
    }
    const vaLanguage = fLanguagesForFiles( sRoot, vsPathFile );
    const sName = aPackage !== null && typeof aPackage.name === "string"
      && aPackage.name !== "" ? aPackage.name : path.basename( sRoot );
    aConfig = {
      name: sName,
      suites: [{ name: "root", directories: [ sTestDir ] }],
      test_directories: [ sTestDir ],
      intent_directories: [ "intent" ],
      guidance_directories: fvGuidanceDirectoriesForInit(),
      languages: vaLanguage,
      read_directories: [ "." ],
      ignored_directories: [ ".git", "node_modules", "tmp", "dist", "coverage" ],
      record_file: path.posix.join( sTestDir, "interactive-passes.jsonl" )
    };
    vsChange.push( "created concord.json" );
  } else {
    try{
      const xConfig = JSON.parse( fRead( sConfig, "utf8" ));
      if( xConfig === null || typeof xConfig !== "object" || Array.isArray( xConfig )){
        vsProblem.push( "concord.json is not one JSON object" );
      } else {
        aConfig = xConfig;
      }
    }
    catch( xError ){ vsProblem.push( "concord.json is not valid JSON" );}
  }
  return {
    aConfig, bConfigWrite, sTestDirCreate, sIntentDirCreate,
    sGuidanceDirCreate, vsChange, vsProblem
  };
};

// @implements s-qfk1yl
// @implements s-jkgs4z
// @implements s-z95m3j
// #im-437be17b
// @tested-by #ut-8bxlac
const fApplyConfigSetupForInit = (
  sRoot, sConfig, aSetup, fMkdir, fWriteFile
) => {
  if( aSetup.sTestDirCreate !== null ){
    fMkdir( path.join( sRoot, aSetup.sTestDirCreate ), { recursive: true });
  }
  if( aSetup.sIntentDirCreate !== null ){
    fMkdir( path.join( sRoot, aSetup.sIntentDirCreate ), { recursive: true });
  }
  if( aSetup.sGuidanceDirCreate !== null ){
    fMkdir( path.join( sRoot, aSetup.sGuidanceDirCreate ), { recursive: true });
  }
  if( aSetup.bConfigWrite ){
    fWriteFile( sConfig, JSON.stringify( aSetup.aConfig, null, 2 ) + "\n" );
  }
};

module.exports = {
  fvGuidanceDirectoriesForInit,
  faConfigSetupForInit,
  fApplyConfigSetupForInit
};
