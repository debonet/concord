"use strict";

const aObsListsNone = {
  bObs: false,
  vaObsBad: [],
  vaCitationDangling: [],
  vaObsLike: []
};

const faCreateObservationAnalysis = ({
  faObservations, fvsKindForLines, fvaBlockForKind, fvtSpanForText,
  fbInSpan, fvnLineStart, fnLineAt, fsWords, fsTypeLine, fvsClassForFile,
  fbLegacySpecificationLinkHashes = () => false
}) => {
  // @implements s-v4j8pk
  // @implements s-0f54cd
  // @implements s-0c51b8
  // @implements s-hf5hn9
  // @implements s-vq6mbm
  // #im-9516bcfe
  // @tested-by #ut-azc72b
  // @tested-by #ut-f4e1c9
  const faKitForModel = ( aModel, fbSatisfied ) => {
    const aKit = {
      fvsKindForLines,
      fvaBlockForKind,
      fvtSpanForText,
      fbInSpan,
      fvnLineStart,
      fnLineAt,
      fsWords,
      fsTypeLine,
      fvsClassForFile,
      fbLegacySpecificationLinkHashes,
      faMarkerForId: ( sId ) => {
        const vaMarker = aModel.avaMarkerForId.get( sId ) || [];
        return vaMarker.length === 1 ? vaMarker[ 0 ] : null;
      },
      fbBodyInSpec: ( sBody ) => aModel.avaMarkerForBody.has( sBody )
    };
    if( fbSatisfied !== undefined ){
      aKit.fbSatisfied = ( aMarker ) => aMarker.sType === "i"
        ? aModel.aLines.vaCheck.some(( aCheck ) => (
          aCheck.aMarker === aMarker && aCheck.sStatus === "passed"
        ))
        : fbSatisfied( aMarker );
    }
    return aKit;
  };

  const faObservationsForModel = ( aModel, fbSatisfied ) => faObservations(
    {
      ...aModel.aObsInput,
      vaSpec: aModel.vaSpecParsed,
      aParseCache: aModel.aParseCache
    },
    faKitForModel( aModel, fbSatisfied )
  );

  const faObsLists = ( aModel, aAnalysis, sPathSpec ) => (
    sPathSpec === undefined
      ? {
        bObs: true,
        ...faObservationsForModel(
          aModel, aAnalysis.aStmtList.fbSatisfied
        )
      }
      : aObsListsNone
  );

  return { faObsLists, faKitForModel, faObservationsForModel };
};

module.exports = { faCreateObservationAnalysis };
