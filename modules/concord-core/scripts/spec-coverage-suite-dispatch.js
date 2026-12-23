"use strict";

const { faRunJestSuite } = require( "./spec-coverage-jest-runner.js" );

// @implements s-mrpnyc
// @implements s-zrgt7e
// #im-e1a17563
// @tested-by #ut-qms7s9
// @tested-by #ut-1m7xoz
const faRunSuite = ({
  aSuite,
  sDirRoot,
  sDirRun,
  fWriteErr,
  faConfigRead,
  faRunBash,
  sPathSetup,
  sPathReporter,
  sPathTransform,
  sPathEnvironment,
  vsTestFile = null
}) => {
  if( aSuite.sRunner === "bash" ){
    return faRunBash( aSuite, sDirRun, vsTestFile );
  }
  return faRunJestSuite({
    aSuite,
    sDirRoot,
    sDirRun,
    fWriteErr,
    faConfigRead,
    sPathSetup,
    sPathReporter,
    sPathTransform,
    sPathEnvironment,
    vsTestFile
  });
};

module.exports = { faRunSuite };
