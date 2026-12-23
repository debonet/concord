"use strict";

const faQueryLookupOperations = ( a ) => {
  const {
    faModel, faModelForReader, fzSidObservation, fsProblemForId,
    fsProblemForType, afsQueryForFlag
  } = a;
  const reIdObservation = /^o-/;

  // @implements s-1jdhhf
  // @implements s-kz8d46
  // @implements s-eel840
  // @implements s-kzyb2a
  // @implements s-2nx55n
  // @implements s-o4q3m9
  // #im-9c2aaa7f
  // @tested-by #it-hwfuk6
  // @tested-by #it-32bm1c
  // @tested-by #it-uzny75
  // @tested-by #it-x2za6w
  // @tested-by #it-hjo5nz
  // @tested-by #ut-biqonr
  const fzQuery = ( reader, vsArg, fWrite, fWriteErr ) => {
    if( vsArg[ 0 ] === "--sid" && reIdObservation.test( vsArg[ 1 ] || "" )){
      return fzSidObservation( reader, vsArg[ 1 ], fWrite, fWriteErr, a );
    }
    const aModel = vsArg[ 0 ] === "--hash"
      ? faModel({
        vaSpec: reader.fvaSpec(),
        vaTest: [],
        aParseCache: reader.aParseCache
      })
      : faModelForReader( reader, true );
    const vaMarker = aModel.avaMarkerForId.get( vsArg[ 1 ]) || [];
    if( vaMarker.length !== 1 ){
      fWriteErr( fsProblemForId( vsArg[ 1 ], vaMarker.length ));
      return 1;
    }
    if( vsArg[ 0 ] === "--candidates" && vaMarker[ 0 ].sType !== "s" ){
      fWriteErr( fsProblemForType( vsArg[ 1 ], vaMarker[ 0 ].sType ));
      return 1;
    }
    if( vsArg[ 0 ] === "--supersession" && vaMarker[ 0 ].sType !== "m" ){
      fWriteErr( fsProblemForType( vsArg[ 1 ], vaMarker[ 0 ].sType ));
      return 1;
    }
    fWrite( afsQueryForFlag[ vsArg[ 0 ]]( aModel, vaMarker[ 0 ]));
    return 0;
  };

  return { fzQuery };
};

module.exports = { faQueryLookupOperations };
