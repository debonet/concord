"use strict";

// @implements s-qjfad5
// @tested-by #ut-y95491
// #im-b20e2377
const fsPlace = ( aEntry ) => aEntry.sPath + ":" + aEntry.nLine;

// @implements s-q4y365
// @tested-by #ut-4a9776
// #im-61c19bac
const fbCallCoveredBy = ( aCall, aStmt ) => aCall.vaStmt.includes( aStmt );

// @implements s-15d6ae
// #im-85bfead6
// @tested-by #ut-mi9syk
const favxGrouped = ( vaEntry, fsKey, fxValue ) => {
  const avxForKey = new Map();
  vaEntry.forEach(( aEntry ) => {
    const vx = avxForKey.get( fsKey( aEntry )) || [];
    avxForKey.set( fsKey( aEntry ), vx.concat([ fxValue( aEntry )]));
  });
  return avxForKey;
};

module.exports = { fbCallCoveredBy, fsPlace, favxGrouped };
