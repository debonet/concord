"use strict";

const { sDirectiveSentinelPattern } = require( "../../language-readers/scripts/directive-comment-sentinel.js" );

// @implements s-5un01z
// #im-599df6f9
// @tested-by #ut-8lvn3w
const aFollowsSyntax = {
  reText: /^\s*@follows/,
  reLine: new RegExp(
    `^\\s*${sDirectiveSentinelPattern} @follows +([a-z]-[a-z0-9]{6})@([0-9a-f]{7})\\s*$`
  ),
  reBlock: new RegExp(
    `^\\s*${sDirectiveSentinelPattern} @follows +([a-z]-[a-z0-9]{6})@([0-9a-f]{7})\\s*$`
  ),
  reLoose: /@follows\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/
};

module.exports = { aFollowsSyntax };
