"use strict";

// @implements s-613a7a
// #im-e1688d13
// @tested-by #ut-kjfehd
// @tested-by #it-i2y4h4
const fbStale = ( aTarget ) => (
  aTarget.sType !== "s" && aTarget.sStamp !== null
  && aTarget.sStamp !== aTarget.aMarker.sHash
);

// @implements s-comu8t
// #im-1b251eae
// @tested-by #ut-gg46qw
const fvsWhyForTarget = ( aTarget, bRulesCited, aKit ) => [
  aTarget.sType === "i" && aTarget.sStamp === null ? "unstamped" : null,
  fbStale( aTarget ) ? "stale" : null,
  aKit.fbSatisfied( aTarget.aMarker )
    ? null
    : aTarget.sType === "s" ? "unproved" : "not passed",
  aTarget.sType === "i" && bRulesCited
    ? "hand check cited from a rules file"
    : null
].filter( Boolean );

module.exports = { fbStale, fvsWhyForTarget };
