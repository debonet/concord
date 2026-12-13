"use strict";

const aModel = require( "./modularization-model.js" );
const aRecommendations = require( "./modularization-recommendations.js" );
const aReport = require( "./modularization-report.js" );
const aState = require( "./modularization-state.js" );
const aReportState = require( "./modularization-report-state.js" );
const aNameState = require( "./modularization-name-state.js" );
const aJson = require( "./modularization-json.js" );

// Keep the established import surface while command owners use focused
// modules internally for model construction, recommendations, and reports.
module.exports = {
  ...aModel, ...aRecommendations, ...aReport,
  ...aState, ...aReportState, ...aNameState, ...aJson
};
