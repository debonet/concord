"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ChildCoverage } = require( "../scripts/spec-coverage-v8.js" );
const { SourceIndex } = require( "../scripts/spec-coverage-collect.js" );
const { fsPathSpawnLog } = require( "../scripts/spec-coverage-window.js" );
const { aCoverageFixture, fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/coverage-v8-record-merged-unit-" )
);

beforeAll(() => fWriteConcord( sDirRoot, { coverage: aCoverageFixture }));
afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-u7iaqo
/* {#ut-1zpjb2} */ test(
  "faRecordMerged assigns spawned coverage to its calling test", () => {
  const sPathTest = "test/merged-child.test.js";
  const sPathTestAbs = path.join( sDirRoot, sPathTest );
  const vaSpawn = [
    { sPath: "src/from-line.js", nSourceLine: 20, nKey: 100 },
    { sPath: "src/from-key.js", nSourceLine: null, nKey: 100 }
  ];
  const sPathLog = fsPathSpawnLog( sDirRoot, sPathTestAbs );
  fs.mkdirSync( path.dirname( sPathLog ), { recursive: true });
  fs.writeFileSync( sPathLog, JSON.stringify({ vaSpawn }));

  const coverage = new ChildCoverage( sDirRoot, sDirRoot, {} );
  const fAddSpawn = jest.spyOn( coverage, "fAddSpawn" ).mockImplementation(() => {});
  jest.spyOn( coverage, "fcAddDir" ).mockReturnValue( 0 );
  coverage.faRecordMerged({
    sPathTest,
    bWindow: true,
    vaTest: [
      { nKey: 100, nSourceLine: 10 },
      { nKey: 200, nSourceLine: 20 }
    ],
    aFile: {}
  });

  expect( fAddSpawn.mock.calls.map(( vaCall ) => vaCall[ 2 ])).toEqual([ 1, 0 ]);
});
