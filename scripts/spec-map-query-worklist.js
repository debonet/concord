"use strict";

const fs = require( "fs" );

const faQueryWorklistOperations = ( a ) => {
  const {
    asVerdictReset, fsPathClean, faModelForRecord, fvaCheckRecordable,
    fvaRecordReset, fsPageForChecks, fsOwnToolPath
  } = a;

  // @implements s-yu6zet
  // #im-be4a5b7d
  // @tested-by #it-pusi5e
  // @tested-by #ut-wpuvp4
  const fnRecordResetLast = ( vaRecord ) => vaRecord.findLastIndex((
    aRecord
  ) => asVerdictReset.has( aRecord.sVerdict ));

  // @implements s-yu6zet
  // #im-cc74eabb
  // @tested-by #ut-zusirh
  const fsDateReset = ( aCheck ) => {
    const nReset = fnRecordResetLast( aCheck.vaRecord );
    return nReset < 0 ? "" : String( aCheck.vaRecord[ nReset ].sDate );
  };

  // @implements s-z7gbzu
  // #im-377d3868
  // @tested-by #ut-1xb75m
  const fbCheckInWork = ( aModel, aCheck, vsWork ) => aModel.aLines.vaCodeRef
    .filter(( aRef ) => aRef.sKind === "checks" && aRef.sReason === null
      && aRef.sId === aCheck.aMarker.sId )
    .some(( aRef ) => [ aRef.sPath, aRef.sPathCode ].some(( sPath ) => (
      sPath !== undefined && vsWork.includes( fsPathClean( sPath ))
    )));

  // @implements s-97jgxt
  // #im-afb27b9b
  // @tested-by #ut-ngxr6r
  const fzCompareWorklist = ( aA, aB ) => (
    Number( aB.bWork ) - Number( aA.bWork )
    || aA.sDateReset.localeCompare( aB.sDateReset )
    || aA.sPath.localeCompare( aB.sPath )
    || aA.aMarker.nLine - aB.aMarker.nLine
  );

  // @implements s-ikjpbw
  // @implements s-z7gbzu
  // @implements s-97jgxt
  // #im-aa908bce
  // @tested-by #it-x5zo05
  // @tested-by #it-pusi5e
  // @tested-by #ut-tqf36c
  const fvaCheckWorklist = ( aModel, vsWork ) => fvaCheckRecordable( aModel )
    .filter(( aCheck ) => (
      aCheck.sStatus === "unchecked" || aCheck.sStatus === "stale"
    ))
    .map(( aCheck ) => ({
      ...aCheck,
      bWork: fbCheckInWork( aModel, aCheck, vsWork ),
      sDateReset: fsDateReset( aCheck )
    }))
    .sort( fzCompareWorklist );

  // @implements s-z7gbzu
  // #im-f32c724d
  // @tested-by #it-pusi5e
  // @tested-by #ut-x72xja
  const fvsWorkForText = ( sText ) => sText.split( "\n" )
    .map(( sLine ) => sLine.trim())
    .filter( Boolean )
    .map( fsPathClean );

  // @implements s-yurmkw
  // @implements s-m4jorm
  // @implements s-iz8176
  // @implements s-b0mknl
  // @implements s-pclybh
  // #im-d169c4f8
  // @tested-by #it-pffp29
  // @tested-by #it-c0gq7z
  // @tested-by #it-23hvam
  // @tested-by #ut-13lrn4
  // @tested-by #ut-scv00h
  const fzWorklist = ( reader, vsArg, fWrite, fWriteErr ) => {
    const sPathWork = vsArg.length === 4 ? vsArg[ 3 ] : null;
    const sTextWork = sPathWork === null ? "" : reader.fsTextAt( sPathWork );
    if( sTextWork === null ){
      fWriteErr( "query: no file at " + sPathWork + "\n" );
      return 1;
    }
    fvaRecordReset( faModelForRecord( reader )).forEach(( aRecord ) => (
      reader.fAppendRecord( aRecord )
    ));
    const aModel = faModelForRecord( reader );
    const vaCheck = fvaCheckWorklist( aModel, fvsWorkForText( sTextWork ));
    reader.fWriteAt( vsArg[ 1 ], fsPageForChecks(
      fs.readFileSync( fsOwnToolPath( "worklist-page.html" ), "utf8" ),
      reader.aConfig.sName,
      vaCheck,
      aModel.aLines.hasher
    ));
    fWrite(
      "Worklist: " + vaCheck.length + " checks written to " + vsArg[ 1 ] + "\n"
    );
    return 0;
  };

  return {
    fnRecordResetLast, fsDateReset, fbCheckInWork, fzCompareWorklist,
    fvaCheckWorklist, fvsWorkForText, fzWorklist
  };
};

module.exports = { faQueryWorklistOperations };
