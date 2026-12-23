"use strict";

const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );

// @implements s-jgzh0j
// #im-0fc64430
// @tested-by #ut-agfber
const fsLineForFence = ( aEntry ) => fsPlace( aEntry ) + "  " + aEntry.sText;

module.exports = { fsLineForFence };
