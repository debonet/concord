"use strict";

const aIndex = require( "../scripts/spec-map-index.js" );
const { faReportComposition } = require(
  "../scripts/spec-map-report-composition.js"
);
const { faQueryOperations } = require( "../scripts/spec-map-query.js" );
const aReport = faReportComposition();

module.exports = {
  ...aIndex,
  ...aReport,
  ...faQueryOperations({ ...aIndex, ...aReport })
};
