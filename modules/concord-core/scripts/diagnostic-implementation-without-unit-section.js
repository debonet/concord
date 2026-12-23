"use strict";

const { fsSection, fsRegion } = require( "./diagnostic-section-formatting.js" );
const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );

// @implements s-p5s17p
// @tested-by #ut-vvmsrs
// #im-19c34d9b
const fvsSectionNoTestUnit = ( aMap ) => [
  fsSection(
    "implementation regions without a unit-test link",
    aMap.vaNoTestUnit.map(( aRef ) => fsPlace( aRef ) + fsRegion( aRef )
      + "  @implements " + aRef.sId )
  )
];

module.exports = { fvsSectionNoTestUnit };
