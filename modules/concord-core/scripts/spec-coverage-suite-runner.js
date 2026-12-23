"use strict";

const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fbCommand } = require( "./spec-coverage-command-runner.js" );
const { ftGit } = require( "./spec-coverage-git-metadata.js" );
const { faRunSuite } = require( "./spec-coverage-suite-dispatch.js" );
const { faConfigRead } = require( "./spec-coverage-jest-config-reader.js" );
const {
  fsEnvironmentResolved,
  fsPathModuleResolved,
  faConfigForSuite,
} = require( "./spec-coverage-jest-runner.js" );
const { fvsUntracedBashCommand, faRunBashSuite } = require(
  "./spec-coverage-bash-runner.js"
);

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
