"use strict";

const aCommon = require( "./modularization-common.js" );
const aRegions = require( "./modularization-regions.js" );
const aDependencies = require( "./modularization-dependencies.js" );
const aComponents = require( "./modularization-components.js" );

module.exports = {
  ...aCommon,
  ...aRegions,
  ...aDependencies,
  ...aComponents
};
