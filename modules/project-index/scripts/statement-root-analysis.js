"use strict";

// @implements s-174d2d
// @implements s-0c4ef8
// @implements s-5i1owy
// @implements s-1yuomz
// @tested-by #ut-v8jr0a
// @tested-by #ut-0ora38
// #im-34a32686
const fvaUnprovedForModel = ( vaStmt, asIdProved, asMarkerRoot ) => (
  vaStmt.filter(( aStmt ) => (
    !asIdProved.has( aStmt.sId ) && !asMarkerRoot.has( aStmt )
  ))
);

// @implements s-0c4ef8
// @tested-by #ut-4t8n6p
// @tested-by #ut-2t9ukz
// #im-8196ca75
const fasMarkerSatisfiedOwn = ( aModel, aLines ) => new Set(
  aModel.vaMarker
    .filter(( aMarker ) => !aMarker.bMalformed )
    .filter(( aMarker ) => aMarker.vsReasonAttr.length === 0 )
    .filter(( aMarker ) => aMarker.sType === "p" || aMarker.sType === "g" )
    .filter(( aMarker ) => !aLines.vaTarget.some(( aTarget ) => (
      aTarget.aMarker === aMarker && aTarget.sReason !== null
    )))
    .concat(
      aLines.vaDefinition
        .filter(( aEntry ) => aEntry.bValid)
        .map(( aEntry ) => aEntry.aMarker ),
      aLines.vaCheck
        .filter(( aEntry ) => aEntry.sStatus === "passed")
        .map(( aEntry ) => aEntry.aMarker )
    )
);

module.exports = { fasMarkerSatisfiedOwn, fvaUnprovedForModel };
