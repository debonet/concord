"use strict";

const {
  fvsLineHeader, fsHeading, fvsLineAttribution
} = require( "./spec-coverage-map-report-shared.js" );
const { fvsSectionUncovered, fvsSectionCoveredUnspecified } = require(
  "./spec-coverage-map-report-regions.js"
);
const { fvsSectionReview } = require(
  "./spec-coverage-map-report-review.js"
);

const cCharUnmeasured = 200;
const asTitleForKind = {
  bash: "Bash descendant ran without tracing",
  env: "process started with an environment that drops the measurement's "
    + "settings",
  node: "Node.js process exited with no coverage collected",
  bundle: "built bundle with no source map"
};

// @implements s-coz6kt
// @implements s-ujk1xp
// @implements s-6qaxu0
// @implements s-jhyvxq
// @tested-by #ut-6zzahy
// @tested-by #it-l2m58j
// @tested-by #it-eb5bhm
// #im-6007ae7d
const fsTextShort = ( sText ) => {
  const sFlat = sText.replace( /\s+/g, " " ).trim();
  return sFlat.length > cCharUnmeasured
    ? sFlat.slice( 0, cCharUnmeasured - 1 ) + "…"
    : sFlat;
};

const fvsSectionUnmeasured = ( aMap ) => {
  const vaEntry = aMap.aMeasurement.vaUnmeasured || [];
  return [ fsHeading( "(d) Unmeasured execution", vaEntry.length )]
    .concat( vaEntry.length === 0 ? [ "  none" ] : [])
    .concat( vaEntry.flatMap(( aEntry ) => [
      "  " + asTitleForKind[ aEntry.sKind ] + ": " + fsTextShort( aEntry.sText )
    ].concat( Array.from( new Set( aEntry.vnUnit.map(( nUnit ) => (
      aMap.vaUnit[ nUnit ].sLabel
    )))).sort().map(( sLabel ) => "    test  " + sLabel ))));
};

const fsReport = ( aMap, aReview ) => (
  fvsLineHeader( aMap.aMeasurement ).concat(
    [ "runtime coverage exclusions: "
      + (( aMap.aMeasurement.vsPathExcluded || []).length
        ? aMap.aMeasurement.vsPathExcluded.join( ", " ) : "none") ],
    fvsSectionUncovered( aMap, aReview ),
    fvsSectionCoveredUnspecified( aMap ),
    fvsSectionReview( aReview ),
    fvsSectionUnmeasured( aMap )
  ).join( "\n" ) + "\n"
);

module.exports = { fsReport };
