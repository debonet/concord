"use strict";

const fbEncloses = ( aOuter, aInner ) => (
  aOuter.nStart <= aInner.nStart && aOuter.nEnd >= aInner.nEnd
);

const fvaStmtUnique = ( vaStmt ) => Array.from(
  new Map( vaStmt.map(( aStmt ) => [ aStmt.sId, aStmt ])).values()
);

// @implements s-zvzlp8
// @implements s-xsusri
// @implements s-uajdrr
// @implements s-43pn5l
// @implements s-vxxg6o
// @tested-by #it-t8jrlw
// @tested-by #it-y9pbvy
// @tested-by #it-43pn5l
// @tested-by #it-hnuja0
// @tested-by #ut-5erq3y
// #im-dd53ba55
const faCallProved = ( aCall, vaCallAll, vaLink ) => {
  const vaEnclosing = vaCallAll.filter(( aOuter ) => (
    fbEncloses( aOuter, aCall )
  ));
  const vaCover = vaLink.filter(( aLink ) => aLink.aStmtNamed !== null );
  return {
    ...aCall,
    vaStmt: fvaStmtUnique( vaCover.map(( aLink ) => aLink.aStmt )),
    vaStmtLinked: fvaStmtUnique(
      vaCover.map(( aLink ) => aLink.aStmtNamed )
    ),
    vsNameEnclosing: vaEnclosing.map(( aOuter ) => aOuter.sName )
  };
};

module.exports = { faCallProved, fvaStmtUnique };
