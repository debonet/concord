"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { pathToFileURL } = require( "url" );
const { ChildCoverage } = require( "../scripts/spec-coverage-v8.js" );
const { SourceIndex } = require( "../scripts/spec-coverage-collect.js" );
const { fsPathSpawnLog } = require( "../scripts/spec-coverage-window.js" );
const { aCoverageFixture, fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( require("path").resolve(__dirname, "../../../test"), "../tmp/coverage-v8-record-merged-integration-" )
);

beforeAll(() => fWriteConcord( sDirRoot, { coverage: aCoverageFixture }));
afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-u7iaqo
/* {#it-y2xbek} */ test( "faRecordMerged attributes child coverage by source line, then key", () => {
  const sPathTest = "test/merged-child.test.js";
  const sPathTestAbs = path.join( sDirRoot, sPathTest );
  const vaSpawn = [
    { sPath: "src/from-line.js", nSourceLine: 20, nKey: 100 },
    { sPath: "src/from-key.js", nSourceLine: null, nKey: 100 }
  ].map(( aSpawn, n ) => {
    const sTextSource = "const value = 1;\n";
    const sPathSource = path.join( sDirRoot, aSpawn.sPath );
    const sDirV8 = path.join( sDirRoot, "child-v8", String( n ));
    fs.mkdirSync( path.dirname( sPathSource ), { recursive: true });
    fs.writeFileSync( sPathSource, sTextSource );
    fs.mkdirSync( sDirV8, { recursive: true });
    fs.writeFileSync( path.join( sDirV8, "coverage-child.json" ), JSON.stringify({
      result: [{
        url: pathToFileURL( sPathSource ).href,
        functions: [{ ranges: [{
          startOffset: 0, endOffset: sTextSource.length, count: 1
        }]}]
      }]
    }));
    return {
      ...aSpawn,
      bCarried: true,
      sDirV8,
      sCommand: "node child.js",
      bNode: true
    };
  });
  const sPathLog = fsPathSpawnLog( sDirRoot, sPathTestAbs );
  fs.mkdirSync( path.dirname( sPathLog ), { recursive: true });
  fs.writeFileSync( sPathLog, JSON.stringify({ vaSpawn }));

  const aRecord = new ChildCoverage( sDirRoot, sDirRoot, new SourceIndex())
    .faRecordMerged({
      sPathTest,
      bWindow: true,
      vaTest: [
        { nKey: 100, nSourceLine: 10 },
        { nKey: 200, nSourceLine: 20 }
      ],
      aFile: {}
    });

  expect( aRecord.aFile[ "src/from-line.js" ].avnUnitForLine )
    .toEqual({ 1: [ 1 ]});
  expect( aRecord.aFile[ "src/from-key.js" ].avnUnitForLine )
    .toEqual({ 1: [ 0 ]});
  expect( aRecord.vaUnmeasured ).toEqual([]);
});
