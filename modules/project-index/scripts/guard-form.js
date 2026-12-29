"use strict";

const { sDirectiveSentinelPattern } = require( "../../language-readers/scripts/directive-comment-sentinel.js" );

// @implements s-9eix2j
// @tested-by #ut-zwazl5
// #im-df04de6a
const reGuardText = /^\s*@guards/;
const reGuardLine = new RegExp(
  `^\\s*${sDirectiveSentinelPattern} @guards +([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?\\s*$`
);
const reGuardLoose = /@guards\s+([a-z]-[a-z0-9]*)@?(\S*)/;

// @implements s-4o88k8
// @implements s-8pgxax
// @tested-by #it-mznspq
// @tested-by #ut-7eaq9m
// #im-338c8b25
const aFormGuard = {
  reText: reGuardText,
  reLine: reGuardLine,
  reLoose: reGuardLoose,
  bGuard: true
};

module.exports = { aFormGuard, reGuardText, reGuardLine, reGuardLoose };
