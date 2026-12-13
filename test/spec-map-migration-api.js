"use strict";

const aIndex = require( "../scripts/spec-map-index.js" );
const { faSplitParts } = require( "../scripts/spec-map-split-parts.js" );

module.exports = { ...aIndex, ...faSplitParts( aIndex ) };
