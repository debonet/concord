"use strict";

// @implements s-7b920d
// @tested-by #ut-qttocm
// #im-20621e7f
const fbCallUnlinked = ( aCall ) => (
  aCall.vaStmt.length === 0 && aCall.vaStmtGuard.length === 0
);

// @implements s-7b920d
// @tested-by #it-pltdm9
// @tested-by #ut-7kq2s4
// #im-581b8db8
const faUnlinkedForCalls = ( vaCallTest ) => {
  const aCountForPath = new Map();
  let cUnlinked = 0;
  vaCallTest.forEach(( aCall ) => {
    if( !fbCallUnlinked( aCall )){ return; }
    cUnlinked += 1;
    aCountForPath.set(
      aCall.sPath,
      ( aCountForPath.get( aCall.sPath ) || 0 ) + 1
    );
  });
  const vaUnlinkedFile = Array.from( aCountForPath, ([ sPath, c ]) => ({
    sPath, c
  })).sort(( aA, aB ) => aB.c - aA.c || aA.sPath.localeCompare( aB.sPath ));
  return {
    cTestRead: vaCallTest.length,
    cUnlinked,
    vaUnlinkedFile
  };
};

module.exports = { faUnlinkedForCalls, fbCallUnlinked };
