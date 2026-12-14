"use strict";

const faSupersessionOperations = ({ aIndex, fsPlace }) => {
  // @implements s-nx9ksh
  // @implements s-e7c28b
  // @tested-by #ut-72ff7n
  // #im-9e8d1c8c
  const fsSupersession = ( aModel, aMarker ) => {
    if( aMarker.sType !== "m" ){
      return aIndex.fsProblemForType( aMarker.sId, aMarker.sType );
    }
    const maNext = new Map(( aModel.vaSupersession || []).map(( aEntry ) => [
      aEntry.sOld, aEntry
    ]));
    const vaLine = [];
    const asSeen = new Set();
    let aAt = aMarker;
    while( !asSeen.has( aAt.sId )){
      asSeen.add( aAt.sId );
      const aNext = maNext.get( aAt.sId );
      if( aNext === undefined ){ break;}
      vaLine.push(
        aNext.sOld + "  " + fsPlace( aNext.aOld ) + "  superseded by  "
        + aNext.sNew + "  " + fsPlace( aNext.aNew )
      );
      aAt = aNext.aNew;
    }
    vaLine.push( "current motive: " + aAt.sId + "  " + fsPlace( aAt ));
    return vaLine.join( "\n" ) + "\n";
  };
  const fsLineForRecord = ( aRecord ) => (
    aRecord.sDate + "  " + aRecord.sVerdict + "  " + aRecord.sHash
    + ( aRecord.sNote ? "  " + aRecord.sNote : "" )
  );

  return { fsSupersession, fsLineForRecord };
};

module.exports = { faSupersessionOperations };
