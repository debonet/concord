"use strict";

const aShared = require( "./spec-coverage-map-report-shared.js" );
const aRegions = require( "./spec-coverage-map-report-regions.js" );
const aReview = require( "./spec-coverage-map-report-review.js" );
const aSummary = require( "./spec-coverage-map-report-summary.js" );

module.exports = { ...aShared, ...aRegions, ...aReview, ...aSummary };
