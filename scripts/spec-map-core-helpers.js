"use strict";

const fsPlace = ( aEntry ) => aEntry.sPath + ":" + aEntry.nLine;

const fbCallCoveredBy = ( aCall, aStmt ) => aCall.vaStmt.includes( aStmt );

module.exports = { fbCallCoveredBy, fsPlace };
