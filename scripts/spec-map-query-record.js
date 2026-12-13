"use strict";

const asKeyAnswer = new Set([ "pass", "fail", "unable" ]);

const faQueryRecordOperations = ( a ) => {
  const {
    faModel, fsProblemForId, fsProblemForType, fasHashForTargets,
    asVerdictForFlag, fbRecordCurrent
  } = a;

  // @implements s-khw3hm
  // @implements s-ggobif
  // #im-39285a09
  // @tested-by #ut-fz1ey8
  const fsDateToday = () => new Date().toISOString().slice( 0, 10 );
  const faModelForRecord = ( reader ) => faModel({
    vaSpec: reader.fvaSpec(),
    vaTest: [],
    ...reader.faFilesRead(),
    vaRecord: reader.fvaRecord(),
    fbExists: ( sPath ) => reader.fbExists( sPath ),
    aFiles: reader,
    aParseCache: reader.aParseCache
  });

  const faRecordFor = ( aMarker, hasher, sVerdict, sNote ) => ({
    sId: aMarker.sId,
    sHash: aMarker.sHash,
    sVerdict,
    sDate: fsDateToday(),
    sNote,
    asHashForTarget: fasHashForTargets( aMarker, hasher )
  });

  // @implements s-j0u6oi
  // #im-233b4f0d
  // @tested-by #it-sge4pr
  // @tested-by #it-c0gq7z
  // @tested-by #ut-h2lch3
  const fsProblemForCheckId = ( aModel, sId ) => {
    const vaMarker = aModel.avaMarkerForId.get( sId ) || [];
    if( vaMarker.length !== 1 ){ return fsProblemForId( sId, vaMarker.length );}
    return vaMarker[ 0 ].sType === "i"
      ? null
      : fsProblemForType( sId, vaMarker[ 0 ].sType );
  };

  // @implements s-yurmkw
  // @implements s-iz8176
  // @implements s-khw3hm
  // @implements s-ggobif
  // @implements s-j0u6oi
  // @implements s-5maqkz
  // #im-f88c9147
  // @tested-by #it-pffp29
  // @tested-by #it-sge4pr
  // @tested-by #it-c0gq7z
  // @tested-by #ut-sqdlpl
  // @tested-by #ut-yv6jqk
  const fzRecord = ( reader, vsArg, fWriteErr ) => {
    const aModel = faModelForRecord( reader );
    const sProblem = fsProblemForCheckId( aModel, vsArg[ 1 ]);
    if( sProblem !== null ){
      fWriteErr( sProblem );
      return 1;
    }
    reader.fAppendRecord( faRecordFor(
      aModel.avaMarkerForId.get( vsArg[ 1 ])[ 0 ],
      aModel.aLines.hasher,
      asVerdictForFlag[ vsArg[ 0 ]],
      vsArg.length === 4 ? vsArg[ 3 ] : ""
    ));
    return 0;
  };

  // @implements s-21250a
  // #im-6839ce19
  // @tested-by #it-uujzoq
  // @tested-by #ut-5kv672
  const fbAnswerWell = ( aAnswer ) => (
    aAnswer !== null
    && typeof aAnswer === "object"
    && typeof aAnswer.sId === "string"
    && typeof aAnswer.sHash === "string"
    && aAnswer.asHashForTarget !== null
    && typeof aAnswer.asHashForTarget === "object"
    && !Array.isArray( aAnswer.asHashForTarget )
    && asKeyAnswer.has( aAnswer.sKey )
    && typeof aAnswer.sNote === "string"
  );

  const fvaAnswerForText = ( sText ) => {
    try{
      const vaAnswer = JSON.parse( sText );
      return Array.isArray( vaAnswer ) && vaAnswer.every( fbAnswerWell )
        ? vaAnswer
        : null;
    }
    catch( e ){
      return null;
    }
  };

  // @implements s-21250a
  // #im-5ee1b13d
  // @tested-by #ut-zjpijx
  const fsProblemForAnswers = ( sPathArg, sText, aModel ) => {
    if( sText === null ){ return "query: no file at " + sPathArg + "\n";}
    const vaAnswer = fvaAnswerForText( sText );
    if( vaAnswer === null ){
      return "query: " + sPathArg + " is not a JSON array of answers\n";
    }
    return vaAnswer
      .map(( aAnswer ) => fsProblemForCheckId( aModel, aAnswer.sId ))
      .filter( Boolean )
      .join( "" ) || null;
  };

  // @implements s-hiu3ve
  // #im-b431ebb3
  // @tested-by #ut-qzrrny
  const faRecordForAnswer = ( aAnswer ) => ({
    sId: aAnswer.sId,
    sHash: aAnswer.sHash,
    sVerdict: aAnswer.sKey,
    sDate: fsDateToday(),
    sNote: aAnswer.sNote,
    asHashForTarget: aAnswer.asHashForTarget
  });

  // @implements s-yurmkw
  // @implements s-1r46le
  // @implements s-hiu3ve
  // @implements s-21250a
  // #im-70a75d16
  // @tested-by #it-uujzoq
  // @tested-by #ut-6ejfi9
  const fzAnswers = ( reader, sPathArg, fWrite, fWriteErr ) => {
    const sText = reader.fsTextAt( sPathArg );
    const aModel = faModelForRecord( reader );
    const sProblem = fsProblemForAnswers( sPathArg, sText, aModel );
    if( sProblem !== null ){
      fWriteErr( sProblem );
      return 1;
    }
    const vaAnswer = fvaAnswerForText( sText );
    vaAnswer.forEach(( aAnswer ) => (
      reader.fAppendRecord( faRecordForAnswer( aAnswer ))
    ));
    fWrite( vaAnswer
      .filter(( aAnswer ) => !fbRecordCurrent(
        aAnswer,
        aModel.avaMarkerForId.get( aAnswer.sId )[ 0 ],
        aModel.aLines.hasher
      ))
      .map(( aAnswer ) => (
        aAnswer.sId + "  answered at a text or code that has since changed, "
        + "so it stays stale\n"
      ))
      .join( "" ));
    return 0;
  };

  const fvaCheckRecordable = ( aModel ) => aModel.aLines.vaCheck.filter((
    aCheck
  ) => (
    aCheck.aMarker.sId !== null
    && aModel.avaMarkerForId.get( aCheck.aMarker.sId ).length === 1
  ));

  return {
    fsDateToday, faModelForRecord, fsProblemForCheckId, faRecordFor,
    fzRecord, fbAnswerWell, fvaAnswerForText, fsProblemForAnswers,
    faRecordForAnswer, fzAnswers, fvaCheckRecordable
  };
};

module.exports = { faQueryRecordOperations };
