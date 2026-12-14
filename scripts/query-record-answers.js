"use strict";

const asKeyAnswer = new Set([ "pass", "fail", "unable" ]);

const faQueryRecordAnswerOperations = ( a ) => {
  const {
    fsDateToday, faModelForRecord, fsProblemForCheckId, fbRecordCurrent
  } = a;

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

  return {
    fbAnswerWell, fvaAnswerForText, fsProblemForAnswers, faRecordForAnswer,
    fzAnswers
  };
};

module.exports = { faQueryRecordAnswerOperations };
