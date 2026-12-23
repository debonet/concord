"use strict";

const { fsTypeLine } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );

// @implements s-61yxwb
// #im-d9c77270
// @tested-by #ut-jvb6nf
const fsProblemForId = ( sId, cMarker ) => (
  cMarker === 0
    ? "query: no spec marks " + sId + "\n"
    : "query: " + sId + " is marked at " + cMarker + " places\n"
);

// @implements s-uw3bvf
// #im-7a2043c8
// @tested-by #ut-qidtyp
const fsProblemForType = ( sId, sType ) => (
  "query: " + sId + " is a line of type " + fsTypeLine( sType ) + "\n"
);

module.exports = { fsProblemForType, fsProblemForId };
