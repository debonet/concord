"use strict";

const faQueryResetOperations = ( a ) => {
  const { faRecordFor, fvaCheckRecordable } = a;

  // @implements s-d0p52k
  // #im-f5880e0b
  // @tested-by #it-x5zo05
  // @tested-by #ut-2a241u
  const fsReasonForReset = ( aCheck ) => {
    if( aCheck.aRecordLast === null ){ return "new";}
    return aCheck.aRecordLast.sHash === aCheck.aMarker.sHash
      ? "code"
      : "reworded";
  };

  // @implements s-bnd035
  // @implements s-d0p52k
  // #im-f1ab3942
  // @tested-by #it-x5zo05
  // @tested-by #ut-215sdh
  const fvaRecordReset = ( aModel ) => fvaCheckRecordable( aModel )
    .filter(( aCheck ) => (
      aCheck.sStatus === "stale" || aCheck.vaRecord.length === 0
    ))
    .map(( aCheck ) => ({
      ...faRecordFor( aCheck.aMarker, aModel.aLines.hasher, "reset", "" ),
      sReason: fsReasonForReset( aCheck )
    }));

  return { fsReasonForReset, fvaRecordReset };
};

module.exports = { faQueryResetOperations };
