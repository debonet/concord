"use strict";

const fvaStmtUnique = ( vaStmt ) => Array.from(
  new Map( vaStmt.map(( aStmt ) => [ aStmt.sId, aStmt ])).values()
);

// @implements s-0e75fk
// @implements s-svtfjm
// @implements s-1yuomz
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-autxfj
// #im-9c3d530e
const fasIdBacked = ( vaTestLinked ) => new Set(
  vaTestLinked.flatMap(( aTest ) => aTest.vaCall
    .filter(( aCall ) => aCall.sKind === "test" )
    .flatMap(( aCall ) => aCall.vaStmt ))
    .map(( aStmt ) => aStmt.sId )
);

// @implements s-0e75fk
// @implements s-p6dv3k
// @implements s-tfl0l5
// @implements s-bnd072
// @implements s-v3q9bp
// @implements s-8usccv
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-evncl7
// #im-73603242
const faCallGuarded = ( aCall, vaGuard ) => {
  const vaStmtGuard = fvaStmtUnique( vaGuard
    .filter(( aGuard ) => aGuard.bBacked
      && aGuard.nRegionStart < aCall.nEnd
      && aGuard.nRegionEnd > aCall.nStart )
    .map(( aGuard ) => aGuard.aStmt ));
  return {
    ...aCall,
    vaStmtGuard,
    vaStmtCounted: fvaStmtUnique( aCall.vaStmtLinked.concat( vaStmtGuard ))
  };
};

module.exports = { faCallGuarded, fasIdBacked };
