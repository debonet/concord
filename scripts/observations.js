"use strict";

const { fvaLikeForLine, fvaLikeForRules } = require(
  "./observation-rules"
);
const { faAssignObservations, faEditForEntry, fsTextEdited } = require(
  "./observation-assignment"
);
const { fazCount } = require( "./observation-shared.js" );
const {
  faTargetParsed, vtReasonForTarget, fsReasonForTargets, fsReasonForEntry,
  faEntryUnmarked, faEntryForHeading, fsReasonForId, fvaEntryChecked,
  fvaEntryForFile, reMarker, reTarget
} = require( "./observation-entries.js" );
const {
  reCitation, fvaCitationForBlock, fvaCitationForMarkdown,
  fvaCitationForCode, fvaCitation
} = require( "./observation-citations.js" );
const {
  fbStale, fvsWhyForTarget, fsStatusForHold, faStatusForEntry,
  fvsLineForObservation, faEntryBad
} = require( "./observation-status.js" );
const {
  fsLineForTargetQuery, fsStatusForQuery, faSidObservation
} = require( "./observation-query.js" );
// @implements s-89dowx
// @implements s-lko4ia
// @implements s-99gqqj
// @implements s-m4ejnc
// @implements s-cz0mnp
// @implements s-1vfjup
// @implements s-bf7qnq
// @implements s-8782no
// @tested-by #it-4exioy
// @tested-by #it-gr3ze5
// @tested-by #it-v28gdm
// @tested-by #it-c67w6t
// @tested-by #it-xaz16r
// @tested-by #it-aqt1mm
// @tested-by #ut-43fcu7
// #im-30edc52d
const faObservations = ( aInput, aKit ) => {
  const vaEntry = aInput.sTextObs === null
    ? []
    : fvaEntryForFile(
      { sPath: aInput.sPathObs, sText: aInput.sTextObs }, aKit
    );
  const vaCitation = fvaCitation( aInput, aKit );
  const azEntryForId = fazCount( vaEntry
    .map(( aEntry ) => aEntry.sId )
    .filter(( sId ) => sId !== null ));
  const vaObs = vaEntry
    .filter(( aEntry ) => aEntry.sReason === null )
    .map(( aEntry ) => ({
      ...aEntry, ...faStatusForEntry( aEntry, vaCitation, aKit )
    }));
  return {
    vaEntry,
    vaCitation,
    vaObsBad: vaEntry
      .filter(( aEntry ) => aEntry.sReason !== null )
      .map(( aEntry ) => faEntryBad( aEntry, aKit )),
    vaCitationDangling: vaCitation.filter(( aCitation ) => (
      azEntryForId.get( aCitation.sId ) !== 1
    )),
    vaObs,
    vsLineObs: vaObs.flatMap(( aObs ) => fvsLineForObservation( aObs, aKit )),
    sLineObsCount: "Observations: " + vaObs.length + ", "
      + vaObs.filter(( aObs ) => aObs.sStatus === "retirable" ).length
      + " retirable",
    vaObsLike: fvaLikeForRules( aInput.vaRules, aKit )
  };
};

module.exports = {
  faObservations,
  faSidObservation,
  faTargetParsed,
  vtReasonForTarget,
  faAssignObservations,
  faEditForEntry,
  fsTextEdited,
  fvsWhyForTarget,
  fsStatusForHold,
  fbStale,
  faStatusForEntry,
  reMarker,
  fvsLineForObservation,
  fvaLikeForLine,
  fvaLikeForRules,
  fvaCitationForMarkdown,
  fvaCitationForBlock,
  fvaCitation,
  fsLineForTargetQuery,
  fsStatusForQuery,
  faEntryForHeading,
  faEntryBad,
  fvaEntryForFile,
  reTarget,
  reCitation
};
