"use strict";

const { fzReport } = require( "./spec-coverage-query-report.js" );
const { fzSid } = require( "./spec-coverage-query-sid.js" );
const { fzFile } = require( "./spec-coverage-query-file.js" );
const { fzQuery } = require( "./spec-coverage-query-dispatch.js" );
const { fzWriteMapFile } = require( "./spec-coverage-query-map-file.js" );

module.exports = { fzReport, fzSid, fzFile, fzQuery, fzWriteMapFile };
