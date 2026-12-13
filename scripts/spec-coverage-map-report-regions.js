"use strict";

const {
  sVerdictMissing, sVerdictUnspecified, fbCovered, fbProving, fsVerdictFor
} = require( "./spec-coverage-review.js" );
const {
  sMarkStale, fsMarkStale, fsPlaceRegion, fvsLineAttribution, fsHeading
} = require( "./spec-coverage-map-report-shared.js" );

const sNoteUnproving = "  (executed only by tests proving nothing)";

const fsLineUncovered = ( aMap, aReview, aRegion ) => {
  const aEntry = aReview.aentryForRegion.get( aRegion );
  return "    " + fsPlaceRegion( aRegion ) + "  " + aRegion.sHash
    + ( fbCovered( aRegion ) ? sNoteUnproving : "" )
    + ( aEntry === undefined ? "" : " — " + aEntry.sReason )
    + fsMarkStale( aMap, aRegion );
};

// @implements s-4ne8xs
// @implements s-vwvdtj
// @implements s-pbndjp
// @implements s-3dd31f
// #im-a93a1a0e
// @tested-by #it-0ulmzt
// @tested-by #it-uucfcw
// @tested-by #ut-yr2osx
// @tested-by #ut-ke3qm8
// @tested-by #it-un3j77
// @tested-by #it-68lgdx
// @tested-by #it-t22qkk
// @tested-by #ut-9jcozp
const fvsSectionUncovered = ( aMap, aReview ) => {
  const vaUncovered = aMap.vaRegion.filter(( aRegion ) => (
    !fbCovered( aRegion )
  ));
  const fvaFor = ( sVerdict ) => vaUncovered.filter(( aRegion ) => (
    fsVerdictFor( aReview, aRegion ) === sVerdict
  ));
  const vaUnspecified = aMap.vaRegion.filter(( aRegion ) => (
    fsVerdictFor( aReview, aRegion ) === sVerdictUnspecified
    && !fbCovered( aRegion )
    && !fbProving( aRegion )
  ));
  const fvsGroup = ( sTitle, vaRegion ) => [
    "  " + fsHeading( sTitle, vaRegion.length )
  ].concat( vaRegion.map(( aRegion ) => (
    fsLineUncovered( aMap, aReview, aRegion )
  )));
  return [ fsHeading( "(a) Uncovered", vaUncovered.length )].concat(
    fvsGroup( "unclassified", fvaFor( null )),
    fvsGroup(
      sVerdictMissing + " — a test is owed", fvaFor( sVerdictMissing )
    ),
    fvsGroup(
      sVerdictUnspecified + " — findings for the architect: no spec states "
      + "what this code does",
      vaUnspecified
    )
  );
};

const fbUnspecifiedCovered = ( aRegion ) => (
  fbCovered( aRegion ) && !fbProving( aRegion )
);

// @implements s-pbndjp
// @implements s-f728ge
// #im-4b9f3407
// @tested-by #it-68lgdx
// @tested-by #it-t22qkk
// @tested-by #it-kaagmo
// @tested-by #ut-nytfft
const fvsSectionCoveredUnspecified = ( aMap ) => {
  const vaRegion = aMap.vaRegion.filter( fbUnspecifiedCovered );
  return [ fsHeading( "(b) Covered but unspecified", vaRegion.length )]
    .concat( vaRegion.flatMap(( aRegion ) => [
      "  " + fsPlaceRegion( aRegion ) + fsMarkStale( aMap, aRegion )
    ].concat( fvsLineAttribution( aRegion, "    " ))));
};

module.exports = { fvsSectionUncovered, fvsSectionCoveredUnspecified };
