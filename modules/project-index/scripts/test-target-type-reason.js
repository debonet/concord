"use strict";

const { fsTypeLine } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );

// @implements s-wmc3ut
// @implements s-xt2qjj
// @implements s-vhci8f
// @tested-by #it-23tlbh
// @tested-by #ut-y0xdm9
// #im-b7749abd
const fsReasonForTestTargetType = ( aLine ) => aLine.sType !== "s"
  ? "names a line of type " + fsTypeLine( aLine.sType )
    + ", which no test proves"
  : null;

module.exports = { fsReasonForTestTargetType };
