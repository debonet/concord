"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { performance } = require( "node:perf_hooks" );
const {
  sFileSummary, fsPathRecord, fsPosix, fbPathInScope
} = require( "./spec-coverage-collect.js" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const fCreateBash = require( "../../language-readers/scripts/languages/bash.js" );
const { fvsUntracedBashCommand } = require( "./spec-coverage-bash-untraced.js" );

// @implements s-tn2pd8
// @implements s-1cabsl
// @implements s-ghfwp5
// @implements s-vt8d3r
// #im-1cbccd2c
// @tested-by #it-l4pi5d
// @tested-by #it-7ne5ex
// @tested-by #it-t1q9sg
// @tested-by #ut-zro9zn
// @tested-by #ut-dyyqf7
const faRunBashSuite = ({ aSuite, sDirRoot, sDirRun, fxSpawnSync,
  vsTestFile = null }) => {
  const sDirSuite = path.resolve( sDirRoot, aSuite.sDirRel );
  const vsPathTestAll = fs.existsSync( sDirSuite )
    && fs.statSync( sDirSuite ).isDirectory()
    ? fs.readdirSync( sDirSuite, { recursive: true })
      .map(( sPath ) => path.join( sDirSuite, sPath ))
      .filter(( sPath ) => fs.statSync( sPath ).isFile())
      .filter(( sPath ) => fCreateBash.fbIsTestPath( sPath ))
      .sort()
    : [];
  const asSelected = vsTestFile === null ? null : new Set( vsTestFile.map(( sPath ) => (
    path.resolve( sDirRoot, sPath )
  )));
  const vsPathTest = asSelected === null ? vsPathTestAll
    : vsPathTestAll.filter(( sPath ) => asSelected.has( path.resolve( sPath )));
  let cPassed = 0;
  let cFailed = 0;
  let cSuiteRuntimeError = 0;
  const vsPathSuiteError = [];
  const aConfig = new ConfigReader( sDirRoot ).faConfig();
  const vsDirSource = aConfig.aConfig.aCoverage.vsDirSource;
  const sPathBashEnv = path.join( sDirRun, "coverage-bash-env.sh" );
  fs.writeFileSync( sPathBashEnv, "set -x\n" );
  vsPathTest.forEach(( sPathTest ) => {
    const sShellOpts = Array.from( new Set(
      ( process.env.SHELLOPTS || "" ).split( ":" ).concat( "xtrace" )
    )).filter( Boolean ).join( ":" );
    const aEnv = {
      ...process.env,
      PS4: "__CONCORD_COV__${BASH_SOURCE[0]}:${LINENO}__ ",
      BASH_ENV: sPathBashEnv,
      SHELLOPTS: sShellOpts
    };
    delete aEnv.BASH_XTRACEFD;
    const nStarted = performance.now();
    const aResult = fxSpawnSync( "bash", [ "-x", sPathTest ], {
      cwd: sDirSuite,
      stdio: [ "ignore", "pipe", "pipe" ],
      env: aEnv,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024
    });
    const sTrace = ( aResult.stderr || "" ) + ( aResult.stdout || "" );
    const aaLineForPath = fCreateBash.fvaTraceBash( sTrace, sDirSuite );
    const aFile = {};
    aaLineForPath.forEach(( vnLine, sPath ) => {
      const sPathRel = fsPosix( path.relative( sDirRoot, sPath ));
      if( fbPathInScope( sPathRel, vsDirSource, sDirRoot )){
        const vnSorted = Array.from( vnLine ).sort(( nA, nB ) => nA - nB );
        aFile[ sPathRel ] = {
          vnLine: vnSorted,
          avnUnitForLine: Object.fromEntries(
            vnSorted.map(( nLine ) => [ nLine, [ -1 ]])
          )
        };
      }
    });
    const aRecord = {
      sSuite: aSuite.sSuite,
      sPathTest: fsPosix( path.relative( sDirRoot, sPathTest )),
      bWindow: false,
      vaTest: [],
      aSummary: {
        cPassed: aResult.status === 0 ? 1 : 0,
        cFailed: aResult.status === 0 ? 0 : 1,
        cSkipped: 0
      },
      nElapsedMs: Math.max( 0, performance.now() - nStarted ),
      aFile,
      vaUnmeasured: fvsUntracedBashCommand( sTrace ).map(( sCommand ) => ({
        sKind: "bash",
        sText: sCommand,
        vnUnit: [ -1 ]
      }))
    };
    fs.writeFileSync(
      fsPathRecord( sDirRun, sPathTest ), JSON.stringify( aRecord )
    );
    if( aResult.status === 0 ){ cPassed++;}
    else{
      cFailed++;
      if( aResult.error !== undefined || aResult.status === null ){
        cSuiteRuntimeError++;
        vsPathSuiteError.push( sPathTest );
      }
    }
  });
  if( vsPathTest.length === 0 ){
    cSuiteRuntimeError = 1;
    vsPathSuiteError.push( sDirSuite );
  }
  const aSummary = {
    cPassed,
    cFailed,
    cSkipped: 0,
    cSuiteRuntimeError,
    bInterrupted: false,
    vsPathSuiteError
  };
  fs.writeFileSync(
    path.join( sDirRun, sFileSummary ), JSON.stringify( aSummary )
  );
  return { xStatus: 0, aSummary };
};

module.exports = { fvsUntracedBashCommand, faRunBashSuite };
