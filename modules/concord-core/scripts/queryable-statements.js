"use strict";

const { fvaLineOfType } = require( "../../project-index/scripts/specification-statements.js" );

// @implements s-xfu66l
// @implements s-nb9o4b
// @tested-by #ut-h81cdz
// #im-eaf4a8d2
const fvaStmtForModel = ( aModel ) => fvaLineOfType( aModel, "s" ).filter((
  aMarker
) => aMarker.sId !== null && (
  aModel.avaMarkerForId.get( aMarker.sId ) || []
).length === 1 );

module.exports = { fvaStmtForModel };
