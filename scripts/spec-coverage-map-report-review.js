"use strict";

const { fsHeading } = require( "./spec-coverage-map-report-shared.js" );

const fsLineEntry = ( sPathReview, aEntry, sWhy ) => (
  "  " + sPathReview + ":" + aEntry.nLine + "  " + aEntry.sText + "  (" + sWhy
  + ")"
);

// @implements s-k46usp
// @implements s-h9g0we
// @implements s-kgz2ns
// @implements s-pywwqh
// #im-9b3db7d7
// @tested-by #it-0y1ick
// @tested-by #it-5axkux
// @tested-by #ut-bl8pbp
const fvsSectionReview = ( aReview ) => {
  const fsLine = ( aEntry, sWhy ) => fsLineEntry( aReview.sPath, aEntry, sWhy );
  const vsLine = aReview.vaMalformed
    .map(( aEntry ) => fsLine( aEntry, "malformed" ))
    .concat( aReview.vaStale.map(( aEntry ) => (
      fsLine( aEntry, "stale: it no longer identifies a measured source region" )
    )))
    .concat( aReview.vaDischarged.map(( aEntry ) => (
      fsLine( aEntry, "discharged: a test now executes it; removable" )
    )));
  return [ fsHeading( "(c) Review file problems", vsLine.length )]
    .concat( aReview.bAbsent ? [ "  " + aReview.sPath + " is absent" ] : [])
    .concat( vsLine );
};

module.exports = { fvsSectionReview };
