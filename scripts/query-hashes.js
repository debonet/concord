"use strict";

const faQueryHashOperations = ( a ) => {
  const { faModel } = a;

  // @implements s-kyro7r
  // #im-84a9aa3a
  // @tested-by #it-8w2he4
  // @tested-by #ut-7qbs3y
  const fzCompareMarkerPlace = ( aA, aB ) => (
    Number( aA.sPath > aB.sPath ) - Number( aA.sPath < aB.sPath )
    || aA.nLine - aB.nLine
    || aA.nOffset - aB.nOffset
  );

  // @implements s-kyro7r
  // @implements s-95ao2f
  // @implements s-9d7b4a
  // #im-936036eb
  // @tested-by #ut-e4pwyl
  // @tested-by #it-8w2he4
  // @tested-by #it-pjudtx
  const fzHashes = ( reader, fWrite ) => {
    const aModel = faModel({
      vaSpec: reader.fvaSpec(),
      vaTest: [],
      aParseCache: reader.aParseCache
    });
    fWrite( aModel.vaMarker
      .filter(( aMarker ) => (
        aMarker.sId !== null
        && ( aModel.avaMarkerForId.get( aMarker.sId ) || []).length === 1
      ))
      .sort( fzCompareMarkerPlace )
      .map(( aMarker ) => (
        aMarker.sId + " " + aMarker.sHash + " " + aMarker.sPath + "\n"
      ))
      .join( "" ));
    return 0;
  };

  return { fzCompareMarkerPlace, fzHashes };
};

module.exports = { faQueryHashOperations };
