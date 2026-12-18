"use strict";

const aIndex = require( "./spec-coverage-source-index.js" );
const aPosition = require( "./spec-coverage-source-map-position.js" );
const aStatement = require( "./spec-coverage-source-map-statement.js" );

module.exports = { ...aIndex, ...aPosition, ...aStatement };
