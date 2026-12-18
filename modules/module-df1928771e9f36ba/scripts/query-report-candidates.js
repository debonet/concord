"use strict";

const faCandidateOperations = ({ aIndex, fsLineForCall }) => {
  // @implements s-ihqgan
  // @implements s-wrdbhk
  // @implements s-nc5n19
  // @tested-by #ut-9871ll
  // @tested-by #ut-hu9ysq
  // @tested-by #ut-z2o182
  // #im-6190a2a9
  const fsCandidates = ( aModel, aStmt ) => {
    const vsTermStmt = aIndex.fvsTermForText( aStmt.sTextIncluded );
    return aModel.vaCallTest
      .filter(( aCall ) => aCall.asOwner.has( aStmt.sPath ))
      .filter(( aCall ) => !aCall.vaStmtLinked.some(( aProved ) => (
        aProved.sId === aStmt.sId
      )))
      .map(( aCall ) => ({
        aCall,
        vsTerm: vsTermStmt.filter(( sTerm ) => (
          aCall.vsNameEnclosing.concat( aCall.sBody ).join( "\n" )
            .includes( sTerm )
        ))
      }))
      .map(( aScore ) => ({ ...aScore, zScore: aScore.vsTerm.length }))
      .filter(( aScore ) => aScore.zScore > 0 )
      .sort(( aA, aB ) => aB.zScore - aA.zScore
        || aA.aCall.sPath.localeCompare( aB.aCall.sPath )
        || aA.aCall.nLine - aB.aCall.nLine)
      .map(( aScore ) => (
        fsLineForCall( aScore.aCall, "" ) + "  score " + aScore.zScore
        + "  terms: " + aScore.vsTerm.join( "," ) + "\n"
      ))
      .join( "" );
  };

  return { fsCandidates };
};

module.exports = { faCandidateOperations };
