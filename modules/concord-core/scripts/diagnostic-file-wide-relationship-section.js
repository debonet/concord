"use strict";

const { fsSection, fsRegion } = require( "./diagnostic-section-formatting.js" );
const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );

// @implements s-ykjtns
// @tested-by #ut-9x6k1y
// #im-b41861db
const fvsSectionFileWide = ( aMap ) => [
  fsSection(
    "file-wide code relationships",
    aMap.vaFileWide.map(( aRef ) => fsPlace( aRef ) + fsRegion( aRef )
      + "  @" + aRef.sKind + " " + aRef.sTarget )
  )
];

module.exports = { fvsSectionFileWide };
