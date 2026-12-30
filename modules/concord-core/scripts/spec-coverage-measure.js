"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { performance } = require( "perf_hooks" );
const { fsDuration } = require( "./command-timing.js" );
const { SourceIndex, fxJsonRead } = require( "./spec-coverage-collect.js" );
const { ChildCoverage } = require( "./spec-coverage-v8.js" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { fsWhyIncomplete } = require( "./spec-coverage-run-result.js" );
const {
  fsEnvironmentResolved, fsPathModuleResolved, fvsUntracedBashCommand,
  faConfigForSuite, SuiteRunner
} = require( "./spec-coverage-suite-runner.js" );
const {
  fvnLineExecutable, fvsPathSourceInScope, favsTextInScope
} = require( "./spec-coverage-source-inventory.js" );
const {
  fsHashForRegion, fvaUnmeasuredForRecords, fvaRegionForFile,
  faMeasurementRunMetadata, faMeasurementForRecords
} = require( "./spec-coverage-measure-records.js" );
const {
  fsDigest, faCurrentRunState, faPlanIncremental, faRecordsMerge,
  faSuiteSummaries, fWriteIncrementalState, faIncrementalStateRead,
  fcTestUnitsForFiles, fWriteIncrementalRunReport
} = require( "./incremental-test-state.js" );

const sDirOutRel = path.join( "tmp", "spec-coverage" );
const sFileMeasurement = "measurement.json";
const fvaSuiteForCoverage = ( aCoverage ) => aCoverage.vaRun.map((
  aRun
) => ({
  sSuite: aRun.sName,
  sDirRel: aRun.sDirRun,
  sRunner: aRun.sRunner || "jest"
}));

const fsDirOut = ( sDirRoot ) => path.join( sDirRoot, sDirOutRel );

const fsPathMeasurement = ( sDirRoot ) => path.join(
  fsDirOut( sDirRoot ), sFileMeasurement
);

const fvaRecordForRun = ( sDirRun, sDirRoot ) => {
  const children = new ChildCoverage( sDirRoot, sDirRun, new SourceIndex());
  return fs.readdirSync( sDirRun )
    .filter(( sName ) => sName.startsWith( "rec-" ))
    .sort()
    .map(( sName ) => {
      const aRecord = fxJsonRead( path.join( sDirRun, sName ));
      return { ...children.faRecordMerged( aRecord ),
        aSummary: aRecord.aSummary || null };
    });
};

// @implements s-pycov2
// @tested-by #ut-pycov7
// #im-559242d2
const faPartialCoverage = ( sDirRun, sDirRoot, aRun ) => {
  let vaRecord = [];
  try{ vaRecord = fvaRecordForRun( sDirRun, sDirRoot );}
  catch( xErr ){ /* Partial reporting must not replace the original failure. */ }
  const aExplicit = aRun.aPartial || {};
  const asSource = new Set();
  const aLines = new Map();
  vaRecord.forEach(( aRecord ) => Object.entries( aRecord.aFile || {}).forEach(([
    sPath, aFile
  ]) => {
    asSource.add( sPath );
    const anLine = aLines.get( sPath ) || new Set();
    ( aFile.vnLine || []).forEach(( nLine ) => anLine.add( nLine ));
    aLines.set( sPath, anLine );
  }));
  const cRecordedLines = Array.from( aLines.values() )
    .reduce(( c, anLine ) => c + anLine.size, 0 );
  const aSummary = aRun.aSummary || {};
  return {
    cPassed: aSummary.cPassed || 0,
    cFailed: aSummary.cFailed || 0,
    cSkipped: aSummary.cSkipped || 0,
    cSourceFiles: Number.isInteger( aExplicit.cSourceFiles )
      ? aExplicit.cSourceFiles : asSource.size,
    cExecutedLines: Number.isInteger( aExplicit.cExecutedLines )
      ? aExplicit.cExecutedLines : cRecordedLines,
    cAttributedLines: Number.isInteger( aExplicit.cAttributedLines )
      ? aExplicit.cAttributedLines : cRecordedLines,
    cAttributionGaps: aExplicit.cAttributionGaps || 0,
    cCollectedItems: aExplicit.cCollectedItems,
    cMappedItems: aExplicit.cMappedItems,
    cUnmappedItems: aExplicit.cUnmappedItems
  };
};

const fsPartialCoverageText = ( sSuite, sWhy, aPartial ) => {
  const vsLine = [
    "spec-coverage: the " + sSuite + " suite did not run to completion ("
      + sWhy + "); the previous measurement is kept",
    "spec-coverage: partial current-run coverage (not saved as a completed measurement)",
    "  suite " + sSuite + ": " + aPartial.cPassed + " passed, "
      + aPartial.cFailed + " failed, " + aPartial.cSkipped + " skipped"
  ];
  if( aPartial.cSourceFiles === 0 && aPartial.cExecutedLines === 0 ){
    vsLine.push( "  coverage data: no current-run coverage data was produced" );
  } else {
    vsLine.push( "  coverage data: " + aPartial.cSourceFiles + " source file(s), "
      + aPartial.cExecutedLines + " executed line(s), "
      + aPartial.cAttributedLines + " line(s) attributed to a test" );
  }
  if( Number.isInteger( aPartial.cUnmappedItems )){
    vsLine.push( "  test identity mapping: " + aPartial.cMappedItems + "/"
      + aPartial.cCollectedItems + " mapped; " + aPartial.cUnmappedItems
      + " unmapped" );
  }
  vsLine.push( "  attribution gaps: " + aPartial.cAttributionGaps,
    "  incomplete reason: " + sWhy,
    "  previous completed measurement is kept" );
  return vsLine.join( "\n" ) + "\n";
};

const fsCommandFailed = ( runner, vsCommand ) => vsCommand.find((
  sCommand
) => !runner.fbCommand( sCommand ));

// @implements s-pyrun6
// @tested-by #ut-pyfp01
// #im-ebe8524e
const fsRunnerFingerprint = ( aCoverage ) => {
  const vsPath = fs.readdirSync( __dirname ).filter(( sName ) => (
    /^spec-coverage-.*\.js$/u.test( sName )
      || [ "incremental-test-state.js", "incremental-test-command.js",
        "run-jest.js", "concord-command-dispatch.js",
        "project-relationship-context.js", "relationship-index.js",
        "parse-cache.js", "concord-config.js", "module-validation.js",
        "modularization-regions.js" ].includes( sName )
  )).sort();
  const vaBytes = vsPath.map(( sName ) => [ sName,
    fs.readFileSync( path.join( __dirname, sName )).toString( "base64" ) ]);
  const bUsesJest = !Array.isArray( aCoverage?.vaRun )
    || aCoverage.vaRun.length === 0
    || aCoverage.vaRun.some(( aRun ) => (
      aRun.sRunner === undefined || aRun.sRunner === "jest"
    ));
  if( bUsesJest ){
    const sJest = require.resolve( "jest/package.json", {
      paths: [ process.cwd() ]
    });
    vaBytes.push([ "jest", fs.readFileSync( sJest ).toString( "base64" ) ]);
  }
  return fsDigest( vaBytes );
};

const faInputState = ( sDirRoot, aCoverage, runner ) => faCurrentRunState(
  sDirRoot, aCoverage, {
    ftGit: runner.ftGit.bind( runner ),
    faConfigRead: runner.faConfigRead?.bind( runner ),
    sFingerprint: fsRunnerFingerprint( aCoverage )
  }
);

const fzAtomicJson = ( sPath, aValue ) => {
  const sTemp = sPath + "." + process.pid + ".next";
  try{
    fs.writeFileSync( sTemp, JSON.stringify( aValue ));
    fs.renameSync( sTemp, sPath );
    return true;
  } catch{
    try{ fs.rmSync( sTemp, { force: true }); } catch{}
    return false;
  }
};

const fsDirRunForSuite = ( sDirRoot, aSuite ) => path.join(
  fsDirOut( sDirRoot ), "run", aSuite.sSuite
);

// @implements s-dokd3g
// @implements s-sb9jpz
// @implements s-sywry8
// @implements s-il6j8g
// @implements s-q7f4w2
// @implements s-n7ivv6
// #im-d3152744
// @tested-by #it-rcis2u
// @tested-by #it-vmu01k
// @tested-by #it-0t386k
// @tested-by #ut-gmlce4
// @tested-by #ut-r6x1b8
// @tested-by #ut-mj5p4x
const fzMeasure = ({
  sDirRoot, aConfig: aConfigGiven, aCoverage, runner, fWriteErr, fsTime,
  vsChanged
}) => {
  const nStarted = performance.now();
  const bIncremental = Array.isArray( vsChanged );
  const aPrior = bIncremental ? faIncrementalStateRead( sDirRoot ) : null;
  const aStateBefore = faInputState( sDirRoot, aCoverage, runner );
  const aPlan = bIncremental
    ? faPlanIncremental({ sDirRoot, vsArg: vsChanged, aBaseline: aPrior,
      aCurrent: aStateBefore })
    : { bFull: true, vsRunTestFile: null, cReusedTestFiles: 0,
      vaInvalidation: [] };
  if( aPlan.bError ){
    aPlan.vaProblem.forEach(( sProblem ) => fWriteErr(
      "concord test: " + sProblem + "\n"
    ));
    return 2;
  }
  const bFallback = bIncremental && aPlan.bFull;
  if( bFallback ){
    aPlan.sFallback = aPlan.sReason;
    aPlan.vaInvalidation = [ aPlan.sReason,
      ...( aPlan.vaInvalidation || []) ];
  }
  const vsRunTestFile = bIncremental && !bFallback
    ? aPlan.vsRunTestFile : null;
  const sDirRunRoot = path.join( fsDirOut( sDirRoot ), "run" );
  fs.rmSync( sDirRunRoot, { recursive: true, force: true });
  const sCommandFailed = fsCommandFailed( runner, aCoverage.vsCommandBefore );
  if( sCommandFailed !== undefined ){
    fWriteErr( "spec-coverage: the command " + sCommandFailed + " failed; "
      + "the previous measurement is kept\n" );
    return 1;
  }
  const vaRecordRun = [];
  let cSuiteExecuted = 0;
  let cSuiteReused = 0;
  const aSuiteRun = {};
  for( const aSuiteDef of fvaSuiteForCoverage( aCoverage )){
    const vsSuiteTest = vsRunTestFile === null ? null : vsRunTestFile.filter(( sPath ) => {
      const sDir = aSuiteDef.sDirRel.replace( /\\/g, "/" ).replace( /\/$/u, "" );
      return sDir === "." || sDir === "" || sPath === sDir
        || sPath.startsWith( sDir + "/" );
    });
    if( vsSuiteTest !== null && vsSuiteTest.length === 0 ){
      fWriteErr( `spec-coverage: reusing suite ${aSuiteDef.sSuite}; `
        + "no affected test files\n" );
      cSuiteReused++;
      continue;
    }
    const sDirRun = fsDirRunForSuite( sDirRoot, aSuiteDef );
    fs.mkdirSync( sDirRun, { recursive: true });
    const nSuiteStarted = performance.now();
    fWriteErr( `spec-coverage: starting suite ${aSuiteDef.sSuite} `
      + `(${vsSuiteTest === null ? "all tests"
        : `${vsSuiteTest.length} selected test file(s)`})\n` );
    const aRun = runner.faRunSuite( aSuiteDef, sDirRun, vsSuiteTest );
    const aSuiteSummary = aRun.aSummary || {};
    fWriteErr( `spec-coverage: finished suite ${aSuiteDef.sSuite}: `
      + `${aSuiteSummary.cPassed || 0} passed, `
      + `${aSuiteSummary.cFailed || 0} failed, `
      + `${aSuiteSummary.cSkipped || 0} skipped in `
      + `${fsDuration( performance.now() - nSuiteStarted )}\n` );
    const sWhy = fsWhyIncomplete( aRun );
    if( sWhy !== null ){
      fWriteErr( fsPartialCoverageText( aSuiteDef.sSuite, sWhy,
        faPartialCoverage( sDirRun, sDirRoot, aRun )));
      return 1;
    }
    cSuiteExecuted++;
    const aRunSummary = aRun.aSummary || {};
    aSuiteRun[ aSuiteDef.sSuite ] = {
      cPassed: aRunSummary.cPassed || 0,
      cFailed: aRunSummary.cFailed || 0,
      cSkipped: aRunSummary.cSkipped || 0
    };
    vaRecordRun.push( ...fvaRecordForRun( sDirRun, sDirRoot ).map(( aRecord ) => ({
      ...aRecord,
      sSuite: aRecord.sSuite ?? aSuiteDef.sSuite
    })));
  }
  const vaRecord = bIncremental && !bFallback
    ? faRecordsMerge( aPrior, vaRecordRun, aPlan, aStateBefore )
    : vaRecordRun;
  const aSuite = bIncremental && !bFallback
    ? faSuiteSummaries( vaRecord ) : aSuiteRun;
  const aStateAfter = faInputState( sDirRoot, aCoverage, runner );
  if( !aStateBefore.sProblem && ( aStateAfter.sProblem
    || aStateBefore.sContract !== aStateAfter.sContract
    || JSON.stringify( aStateBefore.aFile ) !== JSON.stringify( aStateAfter.aFile )
  )){
    fWriteErr( "spec-coverage: project inputs changed while tests were running; "
      + "the previous completed measurement is kept\n" );
    return 1;
  }
  const bStateAvailable = !aStateBefore.sProblem && !aStateAfter.sProblem;
  const sStateProblem = aStateBefore.sProblem || aStateAfter.sProblem;
  const aMeasurement = faMeasurementForRecords({
    vaRecord,
    avsTextForPath: favsTextInScope(
      sDirRoot,
      aCoverage.vsDirSource,
      aCoverage.vsPathExcludedSource || []
    ),
    avsTextForTestFile: new Map( Array.from( new Set(
      vaRecord.map(( aRecord ) => aRecord.sPathTest )
    )).sort().map(( sPath ) => [
      sPath,
      fs.readFileSync( path.join( sDirRoot, sPath ), "utf8" )
    ])),
    aSuite,
    aGit: runner.ftGit(),
    sTime: fsTime(),
    vsPathExcluded: aCoverage.vsPathExcludedSource || []
  });
  const aConfig = aConfigGiven || new ConfigReader( sDirRoot ).faConfig().aConfig;
  const { LinkReader, faMapJoined } = require( "./spec-coverage-map.js" );
  const aMap = faMapJoined({
    sDirRoot,
    aMeasurement,
    aLinks: new LinkReader( sDirRoot, aConfig ).faLinks()
  });
  const aProblem = ( aMap.vaAttributionProblem || [])[ 0 ];
  if( aProblem !== undefined ){
    const sWhy = aProblem.sReason === "global-delta-without-callsite"
      ? "source coverage changed without hits attributable to its exact test "
        + "callsite"
      : "the invocation could not be mapped to exactly one source test unit";
    fWriteErr( "spec-coverage: the " + aProblem.sSuite + " suite did not run "
      + "to completion (test invocation " + aProblem.sName + " in "
      + aProblem.sPathTest + ": " + sWhy + "); the previous measurement is "
      + "kept\n" );
    return 1;
  }
  aMeasurement.aIncrementalRun = bIncremental ? {
    bComplete: true,
    bFullFallback: bFallback,
    sFallback: [ aPlan.sFallback, sStateProblem ].filter( Boolean ).join( "; " ) || null,
    vsInput: vsChanged.slice(),
    vaInvalidation: aPlan.vaInvalidation || [],
    vaMappingChanged: aPlan.vaMappingChanged || [],
    cMappingFilesRechecked: ( aPlan.vaMappingChanged || []).length,
    cExecutedTestFiles: bFallback
      ? vaRecordRun.length
      : vaRecordRun.length,
    cReusedTestFiles: bFallback ? 0 : aPlan.cReusedTestFiles,
    cExecutedTestUnits: bFallback
      ? aStateBefore.sProblem
        ? vaRecordRun.reduce(( c, a ) => c + ( a.vaTest || []).length, 0)
        : fcTestUnitsForFiles( aStateBefore,
          Object.keys( aStateBefore.aTestUnits || {}))
      : aPlan.cExecutedTestUnits,
    cReusedTestUnits: bFallback ? 0 : aPlan.cReusedTestUnits,
    cExecutedSourceFiles: Array.from( new Set( vaRecordRun.flatMap(( aRecord ) => (
      Object.keys( aRecord.aFile || {})
    )))).length,
    cReusedSourceFiles: bFallback ? 0 : Array.from( new Set(
      ( aPrior?.vaRecord || []).filter(( aRecord ) => (
        !aPlan.vsRunTestFile?.includes( aRecord.sPathTest )
      )).flatMap(( aRecord ) => Object.keys( aRecord.aFile || {}))
    )).length,
    vaUnresolved: aPlan.vaUnresolved || [],
    cExecutedSuites: cSuiteExecuted,
    cReusedSuites: cSuiteReused,
    sBaselineRevision: aPrior?.aState?.sRevision || null,
    nElapsedMs: Math.round( performance.now() - nStarted )
  } : null;
  const aCompleted = { nSchema: 1, bComplete: true,
    aState: aStateAfter, vaRecord, aMeasurement };
  if( bStateAvailable && !fWriteIncrementalState( sDirRoot, aCompleted )){
    fWriteErr( "spec-coverage: unable to atomically persist completed test and "
      + "coverage records; the previous completed result is kept\n" );
    return 1;
  }
  const sPath = fsPathMeasurement( sDirRoot );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  if( !fzAtomicJson( sPath, aMeasurement )){
    fWriteErr( "spec-coverage: unable to write the completed measurement; "
      + "the atomic run record remains available\n" );
    return 1;
  }
  if( bIncremental ){
    fWriteIncrementalRunReport( aMeasurement.aIncrementalRun,
      aMeasurement, fWriteErr );
  }
  return 0;
};

module.exports = {
  fsEnvironmentResolved,
  fsPathModuleResolved,
  fvaSuiteForCoverage,
  fvaUnmeasuredForRecords,
  fsDirOut,
  fsPathMeasurement,
  fsRunnerFingerprint,
  faInputState,
  fsHashForRegion,
  faConfigForSuite,
  fvnLineExecutable,
  fvsUntracedBashCommand,
  fvsPathSourceInScope,
  fvaRegionForFile,
  faMeasurementRunMetadata,
  faMeasurementForRecords,
  fvaRecordForRun,
  faPartialCoverage,
  fsPartialCoverageText,
  SuiteRunner,
  fzMeasure
};
