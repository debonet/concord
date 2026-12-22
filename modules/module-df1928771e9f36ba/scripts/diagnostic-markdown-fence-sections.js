"use strict";

const { fsPlace } = require( "../artifact-model/scripts/artifact-model-helpers.js" );

// @implements s-du4nns
// #im-0fc64430
// @tested-by #it-n8crnv
// @tested-by #ut-agfber
const fsLineForFence = ( aEntry ) => fsPlace( aEntry ) + "  " + aEntry.sText;

module.exports = { fsLineForFence };
