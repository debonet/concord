"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { pathToFileURL } = require( "url" );
const { ChildCoverage } = require( "../scripts/spec-coverage-v8.js" );
const { LineUnits, SourceIndex } = require( "../scripts/spec-coverage-collect.js" );
const { aCoverageFixture, fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/coverage-v8-add-script-unit-" )
);

beforeAll(() => fWriteConcord( sDirRoot, { coverage: aCoverageFixture }));
afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-u7iaqo
// @proves s-3afft9
// @proves s-glhene
/* {#ut-zr7b5c} */ test( "fAddScript skips invalid sources and attributes collected lines", () => {
  const units = new LineUnits();
  const index = new SourceIndex();
  const indexMissing = {
    faSource: jest.fn(() => null),
    fxMap: jest.fn(() => null)
  };
  const coverageMissing = new ChildCoverage( sDirRoot, sDirRoot, indexMissing );
  coverageMissing.fbScriptWanted = jest.fn(() => true);

  coverageMissing.fAddScript( units, { url: "file://%ZZ", functions: [] }, 0 );
  expect( coverageMissing.fbScriptWanted ).not.toHaveBeenCalled();
  expect( indexMissing.faSource ).not.toHaveBeenCalled();

  coverageMissing.fAddScript( units, {
    url: pathToFileURL( path.join( sDirRoot, "src", "missing.js" )).href,
    functions: []
  }, 0 );
  expect( indexMissing.faSource ).toHaveBeenCalledTimes( 1 );
  expect( units.aasnForPath.size ).toBe( 0 );

  const sSource = "const childResult = 1;\n";
  const sPathSource = path.join( sDirRoot, "src", "child.js" );
  fs.mkdirSync( path.dirname( sPathSource ), { recursive: true });
  fs.writeFileSync( sPathSource, sSource );
  const coverage = new ChildCoverage( sDirRoot, sDirRoot, index );
  coverage.fbScriptWanted = jest.fn(() => true);
  coverage.fAddScript( units, {
    url: pathToFileURL( sPathSource ).href
  }, 3 );
  expect( units.faFile( 5 )[ "src/child.js" ]).toEqual({
    vnLine: [ 1 ], avnUnitForLine: {}
  });

  coverage.fAddScript( units, {
    url: pathToFileURL( sPathSource ).href,
    functions: [{ ranges: [{ startOffset: 0, endOffset: sSource.length, count: 1 }]}]
  }, 4 );
  expect( units.faFile( 5 )[ "src/child.js" ].avnUnitForLine ).toEqual({ 1: [ 4 ]});
});

// @proves s-u7iaqo
/* {#ut-prw6ul} */ test( "fAddSpawn attributes child-process coverage to its owning test unit", () => {
  const units = new LineUnits();
  const index = new SourceIndex();
  const sText = "const childResult = 1;\n";
  const sPathSource = path.join( sDirRoot, "src", "spawned.js" );
  const sDirV8 = path.join( sDirRoot, "child-v8", "spawned" );
  fs.mkdirSync( path.dirname( sPathSource ), { recursive: true });
  fs.writeFileSync( sPathSource, sText );
  fs.mkdirSync( sDirV8, { recursive: true });
  fs.writeFileSync( path.join( sDirV8, "coverage-child.json" ), JSON.stringify({
    result: [{
      url: pathToFileURL( sPathSource ).href,
      functions: [{ ranges: [{ startOffset: 0, endOffset: sText.length, count: 1 }]}]
    }]
  }));

  const coverage = new ChildCoverage( sDirRoot, sDirRoot, index );
  coverage.fbScriptWanted = jest.fn(() => true);
  coverage.fAddSpawn( units, {
    bCarried: true,
    sCommand: "node child.js",
    sDirV8,
    bNode: true
  }, 2 );

  expect( units.faFile( 3 )[ "src/spawned.js" ].avnUnitForLine )
    .toEqual({ 1: [ 2 ]});
  expect( units.fvaUnmeasured( 3 )).toEqual([]);
});
