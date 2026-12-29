"use strict";

const { aFormGuard } = require( "./guard-form.js" );
const { sDirectiveSentinelPattern } = require( "../../language-readers/scripts/directive-comment-sentinel.js" );

// @implements s-bnd032
// @tested-by #ut-dhk6vz
// #im-b76ea785
const reLinkText = /^\s*@proves/;
const reLinkLine = new RegExp(
  `^\\s*${sDirectiveSentinelPattern} @proves +([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?\\s*$`
);
const reLinkLoose = /@proves\s+([a-z]-[a-z0-9]*)@?(\S*)/;

// @implements s-pyfix2
// @implements s-5un01z
// @tested-by #ut-to2xbg
// #im-fbe8ed52
const aFormLink = {
  reText: reLinkText,
  reLine: reLinkLine,
  reLoose: reLinkLoose,
  bGuard: false
};

module.exports = { aFormLink, aFormGuard };
