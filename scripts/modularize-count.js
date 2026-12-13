"use strict";

// @implements s-g0swg3
// #im-a185cf95
// @tested-by #ut-n4350u
const fzCount = ( aOptions, aState, fWrite ) => {
  if( aOptions.sMode !== "count" ){ return null; }
  fWrite( String( aState.vaOpen.length ) + "\n" );
  return 0;
};

module.exports = { fzCount };
