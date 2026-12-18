"use strict";
// @follows g-7scul0@4eebdb3

const fs = require( "fs" );
const path = require( "path" );
const {
  SuiteRunner, faMeasurementForRecords, fvaRecordForRun
} = require( "../scripts/spec-coverage-measure.js" );
const { aCoverageFixture, fsConcordJson } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDir = path.join( sDirRepo, "tmp", "spec-coverage-jest-timeout-" + process.pid );
const sDirRun = path.join( sDir, "tmp", "spec-coverage", "run", "root" );
const msTimeout = 120000;
const msTimeoutFixture = 1000;
const msWaitPastLimit = 1500;
const fsWait = ( sArgLimit ) => [
  "test( \"a test with " + ( sArgLimit ? "its own limit fails at it" : "no "
    + "limit of its own waits past the ordinary limit" ) + "\", () => (",
  "  new Promise(( f ) => setTimeout( f, " + msWaitPastLimit + " ))",
  ")" + ( sArgLimit ? ", " + sArgLimit : "" ) + " );",
  ""
].join( "\n" );

let aRun = null;
let aMeasurement = null;
const fnUnitNamed = ( sName ) => aMeasurement.vaUnit.findIndex(( aUnit ) => (
  aUnit.sName === sName
));

beforeAll(() => {
  fs.rmSync( sDir, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDir, "test" ), { recursive: true });
  fs.writeFileSync( path.join( sDir, "concord.json" ), fsConcordJson({
    coverage: aCoverageFixture
  }));
  fs.writeFileSync( path.join( sDir, "package.json" ), JSON.stringify({
    jest: {}
  }) + "\n" );
  fs.writeFileSync( path.join( sDir, "test/wait.test.js" ), fsWait( null ));
  fs.writeFileSync( path.join( sDir, "test/limited.test.js" ),
    fsWait( String( msTimeoutFixture )));
  fs.mkdirSync( sDirRun, { recursive: true });
  aRun = new SuiteRunner( sDir, ( s ) => process.stderr.write( s )).faRunSuite(
    { sSuite: "root", sDirRel: "." }, sDirRun
  );
  const vaRecord = fvaRecordForRun( sDirRun, sDir );
  const avsTextForTestFile = new Map( Array.from( new Set(
    vaRecord.map(( aRecord ) => aRecord.sPathTest )
  )).sort().map(( sPath ) => [
    sPath, fs.readFileSync( path.join( sDir, sPath ), "utf8" )
  ]));
  aMeasurement = faMeasurementForRecords({
    vaRecord,
    avsTextForPath: new Map(),
    avsTextForTestFile,
    aSuite: {},
    aGit: { sRevision: "r", bDirty: false },
    sTime: "t"
  });
}, msTimeout );

afterAll(() => fs.rmSync( sDir, { recursive: true, force: true }));

// @proves s-xoq4ak
// @proves s-mrpnyc
/* {#ut-o8ppot} */ test( "spec-coverage-default-timeout-lengthened — a test with no limit of "
  + "its own runs past the ordinary default and passes; one with its own "
  + "limit still fails at it", () => {
  expect( aRun.aSummary.vsTestFailed ).toEqual([
    "a test with its own limit fails at it"
  ]);
  expect( fnUnitNamed(
    "a test with no limit of its own waits past the ordinary limit"
  )).toBeGreaterThanOrEqual( 0 );
});
