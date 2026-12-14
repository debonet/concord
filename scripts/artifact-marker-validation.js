"use strict";

const faBadForMarker = ( aMarker, sReason ) => ({
  sPath: aMarker.sPath,
  nLine: aMarker.nLine,
  sText: aMarker.sToken,
  sReason,
  sId: null
});

// @implements s-3ef917
// @implements s-n10cb0
// @implements s-johg6m
// @implements s-mijuu3
// @implements s-2k6v9x
// @implements s-8p4n1c
// @implements s-4m6qz8
// #im-02e79ef8
// @tested-by #it-8znvj6
// @tested-by #it-h2qwih
// @tested-by #it-hjo5nz
// @tested-by #ut-8elbg6
const fvaMarkerBad = ( aModel ) => (
  aModel.vaMarker
    .filter(( aMarker ) => aMarker.bMalformed )
    .map(( aMarker ) => faBadForMarker( aMarker, aMarker.sReasonMalformed ))
    .concat( aModel.vaMarker
      .filter(( aMarker ) => !aMarker.bMalformed )
      .flatMap(( aMarker ) => (
        aMarker.vsReasonAttr.map(( sReason ) => (
          faBadForMarker( aMarker, sReason )
        ))
      )))
    .concat( aModel.aLines.vaDefinition
      .concat( aModel.aLines.vaCheck )
      .filter(( aEntry ) => aEntry.sReason !== null )
      .map(( aEntry ) => faBadForMarker( aEntry.aMarker, aEntry.sReason )))
    .concat( Array.from( aModel.avaMarkerForBody.values())
      .filter(( vaPlace ) => vaPlace.length > 1 )
      .flat()
      .map(( aMarker ) => ({
        sPath: aMarker.sPath,
        nLine: aMarker.nLine,
        sText: aMarker.sId,
        sReason: "duplicate",
        sId: aMarker.sId
      })))
);

module.exports = { fvaMarkerBad };
