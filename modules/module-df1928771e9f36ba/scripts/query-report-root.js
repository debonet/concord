"use strict";

const faRootOperations = ({ aIndex, aReport, fsPlace }) => {
  const { fvsLineForRoot } = aReport;
  // @implements s-1f2z8r
  // @implements s-cid631
  // @implements s-qmf2lg
  // @tested-by #ut-uugpja
  // #im-4acfe41a
  const fsRoot = ( aModel, aStmt ) => {
    const vsSupersession = ( aModel.vaSupersession || []).flatMap(( aEntry ) => {
      if( aEntry.sOld === aStmt.sId ){
        return [ "superseded by  " + aEntry.sNew + "  "
          + fsPlace( aEntry.aNew ) ];
      }
      if( aEntry.sNew === aStmt.sId ){
        return [ "supersedes  " + aEntry.sOld + "  "
          + fsPlace( aEntry.aOld ) ];
      }
      return [];
    });
    const aRoot = aIndex.faRoots( aModel, aIndex.fasIdProved( aModel )).vaRoot
      .find(( aRootT ) => aRootT.aMarker === aStmt);
    const sRoot = aRoot === undefined
      ? fsPlace( aStmt ) + "  " + aStmt.sId + "  has no conclusions\n"
      : fvsLineForRoot( aRoot ).join( "\n" ) + "\n";
    return sRoot + vsSupersession.map(( sLine ) => sLine + "\n" ).join( "" );
  };

  return { fsRoot };
};

module.exports = { faRootOperations };
