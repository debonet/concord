"use strict";

const faCrossSuiteOperations = ({ aIndex, fnPrefixMatched, fsPlace }) => {
  // @implements s-3oxidy
  // #im-8fd161f3
  // @tested-by #ut-td7ejk
  const fsSuiteForPath = ( vaSuite, sPath ) => {
    const vsPart = sPath.split( "/" );
    const aSuite = vaSuite.find(( aSuiteT ) => aSuiteT.vsDir.some(( sDir ) => (
      fnPrefixMatched( vsPart, aIndex.fsPosix( sDir )) >= 0
    )));
    return aSuite === undefined ? "" : aSuite.sName;
  };
  // @implements s-xsusri
  // #im-1ee7de1b
  // @tested-by #ut-yhyozl
  const fbLinkCoversTest = ( aModel, aLink ) => aModel.vaCallTest.some((
    aCall
  ) => aCall.sPath === aLink.sPath
    && aLink.nRegionStart < aCall.nEnd && aLink.nRegionEnd > aCall.nStart);
  // @implements s-b21zr4
  // @implements s-zybg31
  // @implements s-1yuomz
  // #im-d8ca0fd9
  // @tested-by #ut-hpdbe6
  const fsCrossSuite = ( aModel, vsArg, aConfig ) => (
    aIndex.fvaStmtForModel( aModel )
      .map(( aStmt ) => ({
        aStmt,
        vaLink: aModel.vaLink.filter(( aLink ) => (
          aLink.aStmt === aStmt && fbLinkCoversTest( aModel, aLink )
        ))
      }))
      .filter(( aEntry ) => new Set(
        aEntry.vaLink.map(( aLink ) => fsSuiteForPath(
          aConfig.vaSuite, aLink.sPath
        ))
      ).size > 1 )
      .map(( aEntry ) => [
        fsPlace( aEntry.aStmt ) + "  " + aEntry.aStmt.sId
      ].concat(aEntry.vaLink.map(( aLink ) => "  " + fsPlace( aLink )))
        .join( "\n" ) + "\n" )
      .join( "" )
  );

  return { fsSuiteForPath, fbLinkCoversTest, fsCrossSuite };
};

module.exports = { faCrossSuiteOperations };
