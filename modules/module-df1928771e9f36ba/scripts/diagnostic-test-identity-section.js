"use strict";

const { fsSection } = require( "./diagnostic-section-formatting.js" );

// @implements s-8efsh0
// @tested-by #ut-wth8vp
// #im-210906ef
const fvsSectionTestIdentityBad = ( aMap ) => [
  fsSection(
    "test identity marker problems",
    aMap.vaTestIdentityBad.map(( aEntry ) => (
      aEntry.sPath + ":" + aEntry.nLine + "  " + aEntry.sProblem
    ))
  )
];

module.exports = { fvsSectionTestIdentityBad };
