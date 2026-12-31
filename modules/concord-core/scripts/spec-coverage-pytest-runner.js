"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { sFileSummary, fsPathRecord, fsPosix } = require(
  "./spec-coverage-collect.js"
);
const { fbPathInScope } = require( "./spec-coverage-source-scope.js" );
const fCreatePython = require( "../../language-readers/scripts/languages/python.js" );
const aPythonReader = fCreatePython({});

const sPluginName = "concord_pytest_coverage_plugin";

const sPlugin = `import json
import os
import pytest

class ConcordCoveragePlugin:
    def __init__(self, output):
        self.output = output
        self.items = {}
        self.status = {}
        self.durations = {}

    def pytest_collection_finish(self, session):
        for item in session.items:
            try:
                path = os.path.relpath(item.path, os.getcwd()).replace(os.sep, "/")
                self.items[item.nodeid] = {"path": path, "line": int(item.location[1]) + 1}
            except Exception:
                self.items[item.nodeid] = {"path": None, "line": None}

    def pytest_runtest_logreport(self, report):
        item = self.items.get(report.nodeid)
        if item and isinstance(report.duration, (int, float)) and report.duration >= 0:
            self.durations[item["path"]] = self.durations.get(item["path"], 0.0) + report.duration * 1000
        if report.when == "call" or (report.when == "setup" and report.outcome in ("failed", "skipped")) or (report.when == "teardown" and report.failed):
            self.status[report.nodeid] = report.outcome

    def pytest_sessionfinish(self, session, exitstatus):
        with open(self.output, "w", encoding="utf-8") as stream:
            json.dump({"items": self.items, "status": self.status,
                       "durations": self.durations,
                       "exitstatus": int(exitstatus)}, stream)

def pytest_configure(config):
    output = os.environ["CONCORD_PYTEST_COVERAGE_ITEMS"]
    config.pluginmanager.register(ConcordCoveragePlugin(output), "concord-coverage")
`;

const fWriteAtomic = ( sPath, sText ) => {
  const sPathTemp = sPath + ".tmp-" + process.pid;
  fs.writeFileSync( sPathTemp, sText );
  fs.renameSync( sPathTemp, sPath );
};

const faVersions = ( sDirRoot, fxSpawnSync, sPython = process.env.PYTHON || "python3" ) => {
  const sScript = [
    "import importlib.metadata as m, json, sys",
    "def v(n):",
    "  try: return m.version(n)",
    "  except m.PackageNotFoundError: return None",
    "print(json.dumps({'python': list(sys.version_info[:3]), 'pytest': v('pytest'), 'coverage': v('coverage'), 'pytest_cov': v('pytest-cov')}))"
  ].join( "\n" );
  const aResult = fxSpawnSync( sPython, [ "-c", sScript ], {
    cwd: sDirRoot, encoding: "utf8", stdio: [ "ignore", "pipe", "pipe" ]
  });
  if( aResult.status !== 0 || aResult.error ){ return null;}
  try{ return JSON.parse( aResult.stdout );}
  catch( xErr ){ return null;}
};

const fnVersion = ( sVersion ) => {
  const a = String( sVersion || "" ).match( /^(\d+)\.(\d+)/ );
  return a ? Number( a[ 1 ]) * 100 + Number( a[ 2 ]) : -1;
};

const fsPrerequisiteProblem = ( aVersions ) => {
  if( aVersions === null ){ return "could not inspect Python, pytest, coverage.py, and pytest-cov versions";}
  if( !Array.isArray( aVersions.python ) || aVersions.python.length < 2 ){
    return "could not inspect Python, pytest, coverage.py, and pytest-cov versions";
  }
  if( aVersions.python[ 0 ] < 3 || ( aVersions.python[ 0 ] === 3 && aVersions.python[ 1 ] < 9 )){
    return "Python 3.9 or newer is required";
  }
  for( const [ sName, sVersion, nMinimum ] of [
    [ "pytest", aVersions.pytest, 700 ],
    [ "coverage.py", aVersions.coverage, 700 ],
    [ "pytest-cov", aVersions.pytest_cov, 401 ]
  ]){
    if( sVersion === null || fnVersion( sVersion ) < nMinimum ){
      return sName + " " + ( sName === "pytest-cov" ? "4.1" : "7" ) + " or newer is required";
    }
  }
  return null;
};

const faSummary = ( cPassed, cFailed, cSkipped, cSuiteRuntimeError, vsPathSuiteError ) => ({
  cPassed, cFailed, cSkipped, cSuiteRuntimeError,
  bInterrupted: false, vsPathSuiteError
});

const faIncomplete = ( sDirRun, sSuite, sReason, aPartial = null ) => {
  const aSummary = aPartial === null
    ? faSummary( 0, 1, 0, 1, [ sReason ])
    : faSummary( aPartial.cPassed || 0, aPartial.cFailed || 0,
      aPartial.cSkipped || 0, 1, [ sReason ]);
  fWriteAtomic( path.join( sDirRun, sFileSummary ), JSON.stringify( aSummary ));
  return { xStatus: 1, aSummary, sProblem: sSuite + ": " + sReason,
    ...( aPartial === null ? {} : { aPartial }) };
};

// @implements s-qx8v2t
// @implements s-qx8v2u
// @implements s-qx8v2v
// @implements s-pycol1
// @implements s-pycol2
// @implements s-vt8d3r
// @implements s-qx8v2x
// #im-94af128c
// @tested-by #ut-py7cov
// @tested-by #ut-py7co1
// @tested-by #ut-py7co2
// @tested-by #ut-py7co4
// @tested-by #ut-tqqenx
// @tested-by #ut-d6let5
// @tested-by #ut-cvsb0b
// @tested-by #ut-4pdm6y
// @tested-by #ut-py7co5
// @tested-by #ut-py7co6
// @tested-by #it-pycli1
// @tested-by #it-pycli2
const fnContextItem = ( sContext, asNodeId ) => {
  const sMatch = asNodeId.find(( sNodeId ) => (
    sContext === sNodeId || sContext.startsWith( sNodeId + "|" )
  ));
  return sMatch === undefined ? null : sMatch;
};

const faTestSourceCalls = ( sDirRoot, sPathTest, aCallsForPath ) => {
  if( !aCallsForPath.has( sPathTest )){
    try{
      const sText = fs.readFileSync( path.resolve( sDirRoot, sPathTest ), "utf8" );
      aCallsForPath.set( sPathTest, aPythonReader.fvaTestUnit({
        sPath: sPathTest, sText, bExplicitTest: true
      }));
    } catch( xErr ){
      aCallsForPath.set( sPathTest, null );
    }
  }
  return aCallsForPath.get( sPathTest );
};

const fnDeclarationLineForItem = ( sDirRoot, aItem, aCallsForPath ) => {
  const vaCall = faTestSourceCalls( sDirRoot, aItem.sPath, aCallsForPath );
  if( vaCall === null || !Number.isInteger( aItem.nLine )){ return null;}
  const vaMatch = vaCall.filter(( aCall ) => (
    aCall.nStartLine === aItem.nLine
      || Number.isInteger( aCall.nFirstLine ) && aCall.nFirstLine === aItem.nLine
      || Number.isInteger( aCall.nLine ) && aCall.nLine + 1 === aItem.nLine
  ));
  if( vaMatch.length !== 1 ){ return null; }
  const aCall = vaMatch[ 0 ];
  return Number.isInteger( aCall.nInlineIdentityLine ) ? aCall.nInlineIdentityLine
    : Number.isInteger( aCall.nDeclLine ) ? aCall.nDeclLine
      : Number.isInteger( aCall.nFirstLine ) ? aCall.nFirstLine
        : Number.isInteger( aCall.nStartLine ) ? aCall.nStartLine : aCall.nLine + 1;
};

const faRecords = ({ sDirRoot, aSuite, aCollected, aCoverage, vsDirSource,
  vsPathTest = [] }) => {
  const aCallsForPath = new Map();
  const vaItem = Object.entries( aCollected.items || {}).map(([ sNodeId, aItem ]) => {
    const aFound = { sNodeId, sPath: aItem.path, nLine: aItem.line };
    aFound.nLine = fnDeclarationLineForItem( sDirRoot, aFound, aCallsForPath );
    return aFound;
  });
  const aCoverageFile = {};
  const vsUnmeasured = [];
  for( const [ sPathCoverage, aCovered ] of Object.entries( aCoverage.files || {} )){
    const sPathRel = fsPosix( path.isAbsolute( sPathCoverage )
      ? path.relative( sDirRoot, sPathCoverage ) : sPathCoverage );
    if( !fbPathInScope( sPathRel, vsDirSource, sDirRoot, [], vsPathTest )){ continue;}
    const vnLine = Array.from( new Set( aCovered.executed_lines || [] )).sort(( a, b ) => a - b );
    aCoverageFile[ sPathRel ] = { vnLine, aContexts: aCovered.contexts || {} };
  }
  const asAllNodeId = vaItem.map(( a ) => a.sNodeId );
  for( const [ sPathRel, aCovered ] of Object.entries( aCoverageFile )){
    const anContextLine = new Set();
    for( const [ sLine, vsContext ] of Object.entries( aCovered.aContexts )){
      const nLine = Number( sLine );
      anContextLine.add( nLine );
      const vsNamedContext = vsContext.filter(( sContext ) => sContext !== "");
      if( vsNamedContext.length > 0
        && !vsNamedContext.some(( sContext ) => fnContextItem( sContext, asAllNodeId ) !== null )){
        vsUnmeasured.push({
          sPath: sPathRel, nLine,
          sReason: "executed Python line has no collected pytest item context"
        });
      }
    }
    aCovered.vnLine.forEach(( nLine ) => {
      if( !anContextLine.has( nLine )){
        vsUnmeasured.push({
          sPath: sPathRel, nLine,
          sReason: "executed Python line has no collected pytest item context"
        });
      }
    });
  }
  const asPathTest = Array.from( new Set( vaItem.map(( a ) => a.sPath ).filter( Boolean )));
  const vaRecord = [];
  for( const sPathTest of asPathTest ){
    const vaItemFile = vaItem.filter(( a ) => a.sPath === sPathTest );
    const anItemForContext = new Map( vaItemFile.map(( a, n ) => [ a.sNodeId, n ]));
    const aFile = {};
    for( const [ sPathRel, aCovered ] of Object.entries( aCoverageFile )){
      const avnUnitForLine = {};
      for( const [ sLine, vsContext ] of Object.entries( aCovered.aContexts )){
        const nLine = Number( sLine );
        const vnUnit = Array.from( new Set( vsContext
          .map(( sContext ) => fnContextItem( sContext, Array.from( anItemForContext.keys() )))
          .map(( sNodeId ) => anItemForContext.get( sNodeId ))
          .filter(( nItem ) => Number.isInteger( nItem ))));
        if( vnUnit.length ){ avnUnitForLine[ nLine ] = vnUnit;}
      }
      const vnLine = Object.keys( avnUnitForLine ).map( Number ).sort(( a, b ) => a - b );
      if( vnLine.length ){ aFile[ sPathRel ] = { vnLine, avnUnitForLine };}
    }
    const vaTest = vaItemFile.map(( aItem ) => ({
      sName: aItem.sNodeId,
      nKey: null,
      nSourceLine: aItem.nLine,
      nSourceColumn: null,
      bAttributionIncomplete: !Number.isInteger( aItem.nLine ),
      vnLineFrame: []
    }));
    const asStatus = vaItemFile.map(( aItem ) => aCollected.status?.[ aItem.sNodeId ]);
    const cFailed = asStatus.filter(( s ) => s === "failed").length;
    const cSkipped = asStatus.filter(( s ) => s === "skipped").length;
    if( asStatus.some(( s ) => s === undefined )){
      vaTest.forEach(( aTest ) => { aTest.bAttributionIncomplete = true; });
    }
    const cPassed = Math.max( 0, vaTest.length - cFailed - cSkipped );
    vaRecord.push({
      sSuite: aSuite.sSuite, sPathTest, bWindow: true, vaTest,
      aSummary: { cPassed, cFailed, cSkipped }, aFile, vaUnmeasured: [],
      ...( Number.isFinite( aCollected.durations?.[ sPathTest ])
        && aCollected.durations[ sPathTest ] >= 0
        ? { nElapsedMs: aCollected.durations[ sPathTest ] } : {})
    });
  }
  const cPassed = vaRecord.reduce(( c, a ) => c + a.aSummary.cPassed, 0 );
  const cFailed = vaRecord.reduce(( c, a ) => c + a.aSummary.cFailed, 0 );
  const cSkipped = vaRecord.reduce(( c, a ) => c + a.aSummary.cSkipped, 0 );
  const cExecutedLines = Object.values( aCoverageFile )
    .reduce(( c, a ) => c + a.vnLine.length, 0 );
  const cAttributedLines = Object.values( aCoverageFile ).reduce(( c, a ) => {
    const vnLine = Object.entries( a.aContexts ).filter(([, vsContext ]) => (
      vsContext.some(( sContext ) => fnContextItem( sContext, asAllNodeId ) !== null )
    )).map(([ sLine ]) => Number( sLine ));
    return c + new Set( vnLine ).size;
  }, 0 );
  return { vaRecord, vsUnmeasured, aPartial: {
    cCollectedItems: vaItem.length,
    cMappedItems: vaItem.filter(( a ) => Number.isInteger( a.nLine )).length,
    cUnmappedItems: vaItem.filter(( a ) => !Number.isInteger( a.nLine )).length,
    cPassed, cFailed, cSkipped,
    cSourceFiles: Object.keys( aCoverageFile ).length,
    cExecutedLines,
    cAttributedLines,
    cAttributionGaps: vsUnmeasured.length
  }};
};

const faRunPytestSuite = ({ aSuite, sDirRoot, sDirRun, fxSpawnSync = spawnSync,
  vsTestFile = null, vsDirSource = null, vsPathTest = [] }) => {
  fs.mkdirSync( sDirRun, { recursive: true });
  const sPython = process.env.PYTHON || "python3";
  const aVersions = faVersions( sDirRoot, fxSpawnSync, sPython );
  const sProblem = fsPrerequisiteProblem( aVersions );
  if( sProblem !== null ){ return faIncomplete( sDirRun, aSuite.sSuite, sProblem );}

  const sPathPlugin = path.join( sDirRun, sPluginName + ".py" );
  const sPathItems = path.join( sDirRun, "pytest-items.json" );
  const sPathCoverage = path.join( sDirRun, "pytest-coverage.json" );
  fs.writeFileSync( sPathPlugin, sPlugin );
  const vsSource = ( vsDirSource || []).map(( sDir ) => path.resolve( sDirRoot, sDir ));
  const vsArg = [ "-m", "pytest", "-p", sPluginName,
    "--cov-context=test", "--cov-report=" ];
  if( vsSource.length ){
    vsSource.forEach(( sDir ) => vsArg.push( "--cov=" + sDir ));
  } else { vsArg.push( "--cov" );}
  const vsTargets = vsTestFile === null ? [ path.resolve( sDirRoot, aSuite.sDirRel ) ]
    : vsTestFile.map(( sPath ) => path.resolve( sDirRoot, sPath ));
  vsArg.push( ...vsTargets );
  const aResult = fxSpawnSync( sPython, vsArg, {
    cwd: sDirRoot,
    encoding: "utf8",
    stdio: [ "ignore", "pipe", "pipe" ],
    env: {
      ...process.env,
      PYTHONPATH: [ sDirRun, process.env.PYTHONPATH ].filter( Boolean ).join( path.delimiter ),
      CONCORD_PYTEST_COVERAGE_ITEMS: sPathItems,
      COVERAGE_FILE: path.join( sDirRun, ".coverage" )
    },
    maxBuffer: 64 * 1024 * 1024
  });
  if( aResult.error || aResult.status === null || aResult.status === undefined ){
    return faIncomplete( sDirRun, aSuite.sSuite, "pytest could not complete: " + ( aResult.error?.message || "no exit status" ));
  }
  if( !fs.existsSync( sPathItems )){
    return faIncomplete( sDirRun, aSuite.sSuite, "pytest did not produce collected-item attribution data" );
  }
  let aCollected;
  try{ aCollected = JSON.parse( fs.readFileSync( sPathItems, "utf8" ));}
  catch( xErr ){ return faIncomplete( sDirRun, aSuite.sSuite, "pytest item attribution data is invalid" );}

  const aCoverageResult = fxSpawnSync( sPython, [ "-m", "coverage", "json", "--show-contexts", "-o", sPathCoverage ], {
    cwd: sDirRoot, encoding: "utf8", stdio: [ "ignore", "pipe", "pipe" ],
    env: { ...process.env, COVERAGE_FILE: path.join( sDirRun, ".coverage" ) },
    maxBuffer: 64 * 1024 * 1024
  });
  if( aCoverageResult.status !== 0 || !fs.existsSync( sPathCoverage )){
    return faIncomplete( sDirRun, aSuite.sSuite, "coverage.py did not produce per-test context data" );
  }
  let aCoverage;
  try{ aCoverage = JSON.parse( fs.readFileSync( sPathCoverage, "utf8" ));}
  catch( xErr ){ return faIncomplete( sDirRun, aSuite.sSuite, "coverage.py context data is invalid" );}

  const aRun = faRecords({ sDirRoot, aSuite, aCollected, aCoverage,
    vsDirSource: vsDirSource || [], vsPathTest });
  if( aRun.vsUnmeasured.length || aRun.vaRecord.some(( a ) => a.vaTest.some(( aTest ) => aTest.bAttributionIncomplete ))){
    return faIncomplete( sDirRun, aSuite.sSuite,
      aRun.vsUnmeasured[ 0 ]?.sReason || "a collected pytest item cannot map to one test-unit source location",
      aRun.aPartial );
  }
  aRun.vaRecord.forEach(( aRecord ) => fWriteAtomic(
    fsPathRecord( sDirRun, path.resolve( sDirRoot, aRecord.sPathTest )),
    JSON.stringify( aRecord )
  ));
  const cPassed = aRun.vaRecord.reduce(( c, a ) => c + a.aSummary.cPassed, 0 );
  const cFailed = aRun.vaRecord.reduce(( c, a ) => c + a.aSummary.cFailed, 0 );
  const cSkipped = aRun.vaRecord.reduce(( c, a ) => c + a.aSummary.cSkipped, 0 );
  const bRunFailed = aResult.status !== 0 || aCollected.exitstatus !== 0;
  const aSummary = faSummary( cPassed,
    bRunFailed ? Math.max( 1, cFailed ) : cFailed,
    cSkipped,
    bRunFailed && cFailed === 0 ? 1 : 0,
    bRunFailed && cFailed === 0 ? [ aSuite.sDirRel ] : [] );
  fWriteAtomic( path.join( sDirRun, sFileSummary ), JSON.stringify( aSummary ));
  return { xStatus: aResult.status, aSummary };
};

module.exports = { faRunPytestSuite, faVersions, fsPrerequisiteProblem, faRecords };
