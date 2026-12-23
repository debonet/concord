"use strict";

const { fsSection, fsRegion } = require( "./diagnostic-section-formatting.js" );
const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );

// @implements s-s5f1o3
// @tested-by #ut-2le6mr
// #im-682e9aa4
const fvsSectionLegacyTestedBy = ( aMap ) => [
  fsSection(
    "legacy file-only tested-by links",
    aMap.vaLegacyTestedBy.map(( aRef ) => fsPlace( aRef ) + fsRegion( aRef )
      + "  @tested-by " + aRef.sTestPath )
  )
];

module.exports = { fvsSectionLegacyTestedBy };
