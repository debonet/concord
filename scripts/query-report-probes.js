"use strict";

const faProbeOperations = ({ aIndex, fbCallCoveredBy, fsPlace, fsLineForCall }) => {
  // @implements s-0ovkpr
  // @implements s-mp16u6
  // @implements s-nksahd
  // @tested-by #ut-6eu791
  // #im-52c5008b
  const fsProbes = ( aModel ) => aIndex.fvaStmtForModel( aModel )
    .filter(( aStmt ) => aStmt.bProbe )
    .map(( aStmt ) => [ fsPlace( aStmt ) + "  " + aStmt.sId ]
      .concat( aModel.vaCallTest
        .filter(( aCall ) => fbCallCoveredBy( aCall, aStmt ))
        .map(( aCall ) => "  " + fsLineForCall( aCall, "" )))
      .join( "\n" ) + "\n" )
    .join( "" );

  return { fsProbes };
};

module.exports = { faProbeOperations };
