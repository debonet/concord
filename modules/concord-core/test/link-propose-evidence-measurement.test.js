"use strict";

const fs = require( "fs" );
const path = require( "path" );

const { CoverageReader } = require( "../scripts/link-propose-evidence.js" );

const sDirScratch = path.join( __dirname, "..", "tmp",
  "link-propose-measurement-" + process.pid );
const sPathMeasurement = path.join(
  sDirScratch, "tmp", "spec-coverage", "measurement.json"
);

afterAll(() => fs.rmSync( sDirScratch, { recursive: true, force: true }));

// @proves s-i4ogyf
// @proves s-5c73df
// @proves s-3f92e6
/* {#ut-yxi2r7} */ test( "CoverageReader treats absent and invalid measurements as unavailable", () => {
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirScratch, { recursive: true });
  const reader = new CoverageReader( sDirScratch );

  expect( reader.faMeasurement()).toBeNull();

  fs.mkdirSync( path.dirname( sPathMeasurement ), { recursive: true });
  fs.writeFileSync( sPathMeasurement, "{ invalid JSON" );
  expect( reader.faMeasurement()).toBeNull();

  fs.writeFileSync( sPathMeasurement, "{}\n" );
  expect( reader.faMeasurement()).toBeNull();
  const aLegacy = { vaUnit: [], vaRegion: [], aFile: {} };
  fs.writeFileSync( sPathMeasurement, JSON.stringify( aLegacy ));
  expect( reader.faMeasurement()).toBeNull();
});
