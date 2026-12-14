"use strict";

const faQueryRecordVerdictOperations = ( a ) => {
  const {
    faModel, fsProblemForId, fsProblemForType, fasHashForTargets,
    asVerdictForFlag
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

  // @implements s-4a8n2d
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

  const fvaCheckRecordable = ( aModel ) => aModel.aLines.vaCheck.filter((
    aCheck
  ) => (
    aCheck.aMarker.sId !== null
    && aModel.avaMarkerForId.get( aCheck.aMarker.sId ).length === 1
  ));

  return {
    fsDateToday, faModelForRecord, fsProblemForCheckId, faRecordFor,
    fzRecord, fvaCheckRecordable
  };
};

module.exports = { faQueryRecordVerdictOperations };
