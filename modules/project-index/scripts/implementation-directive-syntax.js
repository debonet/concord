"use strict";

const { sDirectiveSentinelPattern } = require( "../../language-readers/scripts/directive-comment-sentinel.js" );

// @implements s-wu4wc8
// @implements s-5un01z
// #im-f8625bd4
// @tested-by #ut-3hkq1h
// @tested-by #it-29jhoy
const reImplementsText = /^\s*@implements/;
const reImplementsLine = new RegExp(
  `^\\s*${sDirectiveSentinelPattern} @implements +([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?\\s*$`
);
const reImplementsLoose = /@implements\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/;
// @implements s-0nbv3q
// @implements s-5un01z
// #im-606e8f91
// @tested-by #ut-iqk7t8
// @tested-by #it-29jhoy
const reTestedByText = /^\s*@tested-by/;
const reTestedByLine = new RegExp(
  `^\\s*${sDirectiveSentinelPattern} @tested-by +(\\S+)\\s*$`
);
const reTestedByLoose = /@tested-by\s+(\S+)/;
// @implements s-a5z7k9
// @implements s-5un01z
// @tested-by #ut-xh04dj
// #im-effebeac
// @tested-by #it-29jhoy
const reChecksText = /^\s*@checks/;
const reChecksLine = new RegExp(
  `^\\s*${sDirectiveSentinelPattern} @checks +([a-z]-[a-z0-9]{6})@([0-9a-f]{7})\\s*$`
);
const reChecksLoose = /@checks\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/;

// @implements s-wu4wc8
// @implements s-5un01z
// @implements s-c7n91p
// #im-633bcc15
// @tested-by #ut-atqh2h
// @tested-by #ut-etclgw
const aFormImplements = {
  reText: reImplementsText,
  reLine: reImplementsLine,
  reLoose: reImplementsLoose,
  bGuard: false
};

// @implements s-c7n91p
// @implements s-0nbv3q
// #im-50111aaa
// @tested-by #ut-g9zsj9
const aFormTestedBy = {
  reText: reTestedByText,
  reLine: reTestedByLine,
  reLoose: reTestedByLoose,
  bGuard: false
};

// @implements s-c7n91p
// @implements s-a5z7k9
// #im-34788c81
// @tested-by #ut-tfdbmj
// @tested-by #ut-ucjscx
const aFormChecks = {
  reText: reChecksText,
  reLine: reChecksLine,
  reLoose: reChecksLoose,
  bGuard: false
};

module.exports = { aFormImplements, aFormTestedBy, aFormChecks };
