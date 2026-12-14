"use strict";

// @implements s-4quwlu
// #im-bd63e2d1
// @tested-by #ut-5ueqg7
const fasHashForTargets = ( aMarker, hasher ) => Object.fromEntries(
  Array.from( new Set( hasher.aModel.vaCodeRef
    .filter(( aRef ) => aRef.sKind === "checks" && aRef.sReason === null
      && aRef.sId === aMarker.sId )
    .map(( aRef ) => aRef.sPathCode || aRef.sPath )))
    .map(( sTarget ) => [
      sTarget, hasher.fsHashForCheckTarget( sTarget, aMarker.sId )
    ])
);

module.exports = { fasHashForTargets };
