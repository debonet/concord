"use strict";

const crypto = require( "crypto" );

// @implements s-3uwmnn
// @tested-by #ut-s2my3t
// #im-c5a399eb
const fsTestUnitId = ( sPath, aCall, nOccurrence ) => {
  const sRange = `L${aCall.nFirstLine}-L${aCall.nLastLine}:${nOccurrence}`;
  return "tu-" + crypto.createHash( "sha256" )
    .update( `${sPath}:${sRange}`, "utf8" ).digest( "hex" ).slice( 0, 8 );
};

module.exports = { fsTestUnitId };
