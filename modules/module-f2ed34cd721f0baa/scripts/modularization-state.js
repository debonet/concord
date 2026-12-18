"use strict";

const aCommon = require(
  "./modularization-state-common.js"
);
const aReader = require(
  "./modularization-decision-reader.js"
);
const aMotive = require(
  "./modularization-motive-status.js"
);
const aHead = require(
  "./modularization-head.js"
);
const aState = require( "./modularization-state-core.js" );
const aWriter = require(
  "./modularization-decision-writer.js"
);

module.exports = {
  ...aCommon,
  ...aReader,
  ...aMotive,
  ...aHead,
  ...aState,
  ...aWriter
};
