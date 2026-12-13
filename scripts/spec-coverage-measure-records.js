"use strict";

const aUnits = require( "./spec-coverage-record-units.js" );
const aUnmeasured = require( "./spec-coverage-unmeasured-records.js" );
const aRegions = require( "./spec-coverage-source-regions-records.js" );
const aMetadata = require( "./spec-coverage-run-metadata.js" );
const aTestFiles = require( "./spec-coverage-test-file-hashes.js" );
const aMeasurement = require( "./spec-coverage-measurement-records.js" );

module.exports = {
  ...aUnits,
  ...aUnmeasured,
  ...aRegions,
  ...aMetadata,
  ...aTestFiles,
  ...aMeasurement
};
