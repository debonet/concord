"use strict";

// @implements s-qx8v2u
// @implements s-pyrun4
// @tested-by #ut-tqnbqv
// #im-4793314b
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fbCommand } = require( "./spec-coverage-command-runner.js" );
const { ftGit } = require( "./spec-coverage-git-metadata.js" );
const { faRunSuite } = require( "./spec-coverage-suite-dispatch.js" );
const faConfigRead = ( ...vaArg ) => require(
  "./spec-coverage-jest-config-reader.js"
).faConfigRead( ...vaArg );
const fsEnvironmentResolved = ( ...vaArg ) => require(
  "./spec-coverage-jest-runner.js"
).fsEnvironmentResolved( ...vaArg );
const fsPathModuleResolved = ( ...vaArg ) => require(
  "./spec-coverage-jest-runner.js"
).fsPathModuleResolved( ...vaArg );
const faConfigForSuite = ( ...vaArg ) => require(
  "./spec-coverage-jest-runner.js"
).faConfigForSuite( ...vaArg );
const { fvsUntracedBashCommand, faRunBashSuite } = require(
  "./spec-coverage-bash-runner.js"
);
const { faRunPytestSuite } = require( "./spec-coverage-pytest-runner.js" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );

class SuiteRunner {
  constructor( sDirRoot, fWriteErr, fxSpawnSync = spawnSync ){
    this.sDirRoot = sDirRoot;
    this.fWriteErr = fWriteErr;
    this.fxSpawnSync = fxSpawnSync;
  }

  fbCommand( sCommand ){
    return fbCommand( this.sDirRoot, sCommand );
  }

  faConfigRead( sDirSuite ){
    return faConfigRead( sDirSuite );
  }

  faRunSuite( aSuite, sDirRun, vsTestFile = null ){
    return faRunSuite({
      aSuite,
      sDirRoot: this.sDirRoot,
      sDirRun,
      fWriteErr: this.fWriteErr,
      faConfigRead: this.faConfigRead.bind( this ),
      faRunBash: this.faRunBash.bind( this ),
      faRunPytest: this.faRunPytest.bind( this ),
      sPathSetup: path.join( __dirname, "spec-coverage-setup.js" ),
      sPathReporter: path.join( __dirname, "spec-coverage-reporter.js" ),
      sPathTransform: path.join( __dirname, "spec-coverage-transform.js" ),
      sPathEnvironment: path.join( __dirname, "spec-coverage-environment.js" ),
      vsTestFile
    });
  }

  faRunBash( aSuite, sDirRun, vsTestFile = null ){
    return faRunBashSuite({
      aSuite,
      sDirRoot: this.sDirRoot,
      sDirRun,
      fxSpawnSync: this.fxSpawnSync,
      vsTestFile
    });
  }

  faRunPytest( aSuite, sDirRun, vsTestFile = null ){
    const aRead = new ConfigReader( this.sDirRoot ).faConfig();
    return faRunPytestSuite({
      aSuite,
      sDirRoot: this.sDirRoot,
      sDirRun,
      fxSpawnSync: this.fxSpawnSync,
      vsTestFile,
      vsDirSource: aRead.aConfig?.aCoverage?.vsDirSource || [],
      vsPathTest: aRead.aConfig?.vsPathTest || []
    });
  }

  ftGit(){
    return ftGit( this.sDirRoot, this.fxSpawnSync );
  }
}

module.exports = {
  fsEnvironmentResolved,
  fsPathModuleResolved,
  fvsUntracedBashCommand,
  faConfigForSuite,
  SuiteRunner
};
