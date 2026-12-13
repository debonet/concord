"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { SourceIndex, fxJsonRead } = require( "./spec-coverage-collect.js" );
const { ChildCoverage } = require( "./spec-coverage-v8.js" );
const { ConfigReader } = require( "./concord-config.js" );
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
    .map(( sName ) => children.faRecordMerged(
      fxJsonRead( path.join( sDirRun, sName ))
    ));
};

const fsCommandFailed = ( runner, vsCommand ) => vsCommand.find((
  sCommand
) => !runner.fbCommand( sCommand ));

const fsDirRunForSuite = ( sDirRoot, aSuite ) => path.join(
  fsDirOut( sDirRoot ), "run", aSuite.sSuite
);

// @implements s-dokd3g
// @implements s-sb9jpz
// @implements s-sywry8
// @implements s-il6j8g
// #im-d3152744
// @tested-by #it-rcis2u
// @tested-by #it-vmu01k
// @tested-by #it-0t386k
// @tested-by #ut-gmlce4
// @tested-by #ut-mj5p4x
const fzMeasure = ({
  sDirRoot, aConfig: aConfigGiven, aCoverage, runner, fWriteErr, fsTime
}) => {
  fs.rmSync( path.join( fsDirOut( sDirRoot ), "run" ), {
    recursive: true, force: true
  });
  const sCommandFailed = fsCommandFailed( runner, aCoverage.vsCommandBefore );
  if( sCommandFailed !== undefined ){
    fWriteErr( "spec-coverage: the command " + sCommandFailed + " failed; "
      + "the previous measurement is kept\n" );
    return 1;
  }
  const aSuite = {};
  const vaRecord = [];
  for( const aSuiteDef of fvaSuiteForCoverage( aCoverage )){
    const sDirRun = fsDirRunForSuite( sDirRoot, aSuiteDef );
    fs.mkdirSync( sDirRun, { recursive: true });
    const aRun = runner.faRunSuite( aSuiteDef, sDirRun );
    const sWhy = fsWhyIncomplete( aRun );
    if( sWhy !== null ){
      fWriteErr( "spec-coverage: the " + aSuiteDef.sSuite + " suite did not "
        + "run to completion (" + sWhy + "); the previous measurement is "
        + "kept\n" );
      return 1;
    }
    aSuite[ aSuiteDef.sSuite ] = {
      cPassed: aRun.aSummary.cPassed,
      cFailed: aRun.aSummary.cFailed,
      cSkipped: aRun.aSummary.cSkipped
    };
    vaRecord.push( ...fvaRecordForRun( sDirRun, sDirRoot ).map(( aRecord ) => ({
      ...aRecord,
      sSuite: aRecord.sSuite ?? aSuiteDef.sSuite
    })));
  }
  const aMeasurement = faMeasurementForRecords({
    vaRecord,
    avsTextForPath: favsTextInScope( sDirRoot, aCoverage.vsDirSource ),
    avsTextForTestFile: new Map( Array.from( new Set(
      vaRecord.map(( aRecord ) => aRecord.sPathTest )
    )).sort().map(( sPath ) => [
      sPath,
      fs.readFileSync( path.join( sDirRoot, sPath ), "utf8" )
    ])),
    aSuite,
    aGit: runner.ftGit(),
    sTime: fsTime()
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
  const sPath = fsPathMeasurement( sDirRoot );
  fs.writeFileSync( sPath + ".next", JSON.stringify( aMeasurement ));
  fs.renameSync( sPath + ".next", sPath );
  return 0;
};

module.exports = {
  fsEnvironmentResolved,
  fsPathModuleResolved,
  fvaSuiteForCoverage,
  fvaUnmeasuredForRecords,
  fsDirOut,
  fsPathMeasurement,
  fsHashForRegion,
  faConfigForSuite,
  fvnLineExecutable,
  fvsUntracedBashCommand,
  fvsPathSourceInScope,
  fvaRegionForFile,
  faMeasurementRunMetadata,
  faMeasurementForRecords,
  fvaRecordForRun,
  SuiteRunner,
  fzMeasure
};
