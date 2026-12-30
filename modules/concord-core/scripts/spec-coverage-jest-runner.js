"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { sEnvRun, sFileSummary } = require( "./spec-coverage-collect.js" );
const { sEnvEnvironment } = require( "./spec-coverage-window.js" );
const { faConfigRead } = require( "./spec-coverage-jest-config-reader.js" );
const { fsEnvironmentResolved } = require(
  "./spec-coverage-jest-environment.js"
);

const sTokenRootDir = "<rootDir>";
const aTransformDefault = { "\\.[jt]sx?$": "babel-jest" };
const sReUntransformed = "^.+$";
const msTimeoutJest = 5000;
const cSlowdown = 6;

const fxRootDirExpanded = ( x, sDirSuite ) => {
  if( typeof x === "string" ){
    return x.split( sTokenRootDir ).join( sDirSuite );
  }
  if( Array.isArray( x )){
    return x.map(( xItem ) => fxRootDirExpanded( xItem, sDirSuite ));
  }
  if( x === null || typeof x !== "object" ){ return x;}
  return Object.fromEntries( Object.entries( x ).map(( tEntry ) => [
    fxRootDirExpanded( tEntry[ 0 ], sDirSuite ),
    fxRootDirExpanded( tEntry[ 1 ], sDirSuite )
  ]));
};

const fsPathModuleResolved = ( sName, sDirSuite ) => {
  if( path.isAbsolute( sName )){ return sName;}
  try{ return require.resolve( sName, { paths: [ sDirSuite ]});}
  catch( xErr ){ return path.resolve( sDirSuite, sName );}
};

const faTransformGuarded = ( aTransform, sDirSuite, sPathTransform ) => ({
  ...Object.fromEntries(
    Object.entries( aTransform || aTransformDefault ).map(([ sRe, x ]) => {
      const [ sName, xConfigInner ] = Array.isArray( x ) ? x : [ x, {}];
      return [ sRe, [ sPathTransform, {
        sPathInner: fsPathModuleResolved( sName, sDirSuite ),
        xConfigInner: xConfigInner || {}
      }]];
    })
  ),
  [ sReUntransformed ]: [ sPathTransform, {
    sPathInner: null, xConfigInner: {}
  }]
});

// @implements s-qpkoc3
// @implements s-xoq4ak
// @implements s-bi8reu
// @implements s-vc6f91
// #im-20009f7d
// @tested-by #ut-j7oxc1
// @tested-by #ut-o8ppot
// @tested-by #ut-vcsj47
const faConfigForSuite = ({
  aConfig,
  sDirSuite,
  sDirRoot,
  sDirRun,
  sSuite,
  sPathSetup,
  sPathReporter,
  sPathTransform,
  sPathEnvironment
}) => {
  const aExpanded = fxRootDirExpanded( aConfig, sDirSuite );
  return {
    ...aExpanded,
    rootDir: sDirRoot,
    transform: faTransformGuarded(
      aExpanded.transform, sDirSuite, sPathTransform
    ),
    testTimeout: ( aExpanded.testTimeout || msTimeoutJest ) * cSlowdown,
    roots: aExpanded.roots || [ sDirSuite ],
    testEnvironment: sPathEnvironment,
    setupFilesAfterEnv: ( aExpanded.setupFilesAfterEnv || [])
      .concat( sPathSetup ),
    collectCoverage: true,
    coverageProvider: "babel",
    coverageReporters: [ "text-summary" ],
    coverageDirectory: path.join( sDirRun, "coverage" ),
    reporters: ( aExpanded.reporters || []).concat([
      [ sPathReporter, { sDirRun, sDirRoot, sSuite }]
    ])
  };
};

const faRunJestSuite = ({
  aSuite,
  sDirRoot,
  sDirRun,
  fWriteErr,
  faConfigRead: faReadConfig = faConfigRead,
  sPathSetup,
  sPathReporter,
  sPathTransform,
  sPathEnvironment,
  vsTestFile = null
}) => {
  const sDirSuite = path.join( sDirRoot, aSuite.sDirRel );
  const sPathConfig = path.join( sDirRun, "jest.config.json" );
  const aConfig = faReadConfig( sDirSuite );
  fs.writeFileSync( sPathConfig, JSON.stringify( faConfigForSuite({
    aConfig,
    sDirSuite,
    sDirRoot,
    sDirRun,
    sSuite: aSuite.sSuite,
    sPathSetup,
    sPathReporter,
    sPathTransform,
    sPathEnvironment
  }), null, 2 ));
  const vsArg = [
      require.resolve( "jest/bin/jest", { paths: [ sDirSuite ]}),
      "--config", sPathConfig
    ];
  if( vsTestFile !== null && vsTestFile.length ){
    vsArg.push( "--runTestsByPath", ...vsTestFile.map(( sPath ) => (
      path.resolve( sDirRoot, sPath )
    )));
  }
  const aResult = spawnSync(
    process.execPath,
    vsArg,
    {
      cwd: sDirSuite,
      stdio: [ "ignore", "pipe", "pipe" ],
      env: {
        ...process.env,
        [ sEnvRun ]: sDirRun,
        [ sEnvEnvironment ]: fsEnvironmentResolved(
          fxRootDirExpanded( aConfig, sDirSuite ).testEnvironment, sDirSuite
        )
      }
    }
  );
  const aSummary = require( "./spec-coverage-collect.js" ).fxJsonRead(
    path.join( sDirRun, sFileSummary )
  );
  if( aResult.status !== 0 || aSummary?.cSuiteRuntimeError > 0 ){
    const sFailure = ( aSummary?.vaTestFailure || []).map(( aFailure ) => (
      `${aFailure.sPathTest || "<suite>"}: ${aFailure.sName}\n`
        + `${( aFailure.vsMessage || []).join( "\n" )}`
    )).join( "\n" );
    const sOutput = [ aResult.stdout, aResult.stderr ]
      .map(( s ) => String( s || "" ).trim())
      .filter(( s ) => s !== "")
      .concat( sFailure )
      .filter(( s ) => s !== "")
      .join( "\n" );
    if( sOutput !== "" ){ fWriteErr( sOutput + "\n" );}
  }
  return { xStatus: aResult.status, aSummary };
};

module.exports = {
  fsEnvironmentResolved,
  fsPathModuleResolved,
  faConfigForSuite,
  faConfigRead,
  faRunJestSuite
};
