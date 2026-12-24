"use strict";

const { faRunJestSuite } = require( "./spec-coverage-jest-runner.js" );

// @implements s-mrpnyc
// @implements s-zrgt7e
// @implements s-qx8v2u
// #im-e1a17563
// @tested-by #ut-qms7s9
// @tested-by #ut-1m7xoz
// @tested-by #ut-py7co3
const faRunSuite = ({
  aSuite,
  sDirRoot,
  sDirRun,
  fWriteErr,
  faConfigRead,
  faRunBash,
  faRunPytest,
  sPathSetup,
  sPathReporter,
  sPathTransform,
  sPathEnvironment,
  vsTestFile = null
}) => {
  if( aSuite.sRunner === "bash" ){
    return faRunBash( aSuite, sDirRun, vsTestFile );
  }
  if( aSuite.sRunner === "pytest" ){
    return faRunPytest( aSuite, sDirRun, vsTestFile );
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
