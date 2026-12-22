"use strict";

const { favxGrouped } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );

const favaMarkerForBody = ( vaMarker ) => favxGrouped(
  vaMarker.filter(( aMarker ) => (
    aMarker.sId !== null && !aMarker.bMalformed
  )),
  ( aMarker ) => aMarker.sBody,
  ( aMarker ) => aMarker
);

// @implements s-eabbb6
// @implements s-xw29cs
// #im-3d93d1ae
// @tested-by #ut-vasxl1
// @tested-by #ut-7k2y4p
const faIndexForMarkers = ( vaMarker ) => {
  const avaMarkerForBody = favaMarkerForBody( vaMarker );
  return {
    avaMarkerForBody,
    avaMarkerForId: new Map(
      Array.from( avaMarkerForBody.values()).flatMap(( vaPlace ) => (
        vaPlace.map(( aMarker ) => [ aMarker.sId, vaPlace ])
      ))
    )
  };
};

// @implements s-74bf31
// #im-7afb945b
// @tested-by #ut-gonbvy
const fvaLineOfType = ( aModel, sType ) => aModel.vaMarker.filter(( aMarker ) => (
  !aMarker.bMalformed && aMarker.sType === sType
));

module.exports = { faIndexForMarkers, favaMarkerForBody, fvaLineOfType };
