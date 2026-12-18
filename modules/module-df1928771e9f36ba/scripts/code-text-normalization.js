"use strict";

// @implements s-e55201
// @implements s-zcb6gq
// @tested-by #ut-nrm4hv
// @tested-by #ut-iafj8d
// #im-dc206ffe
const fsCodeNormal = ( sText, vsClass ) => {
  const reCharSpace = /\s/;
  const reCharWord = /[\p{L}\p{N}_$]/u;
  let sOut = "";
  let bGap = false;
  for( let n = 0; n < sText.length; n++ ){
    const ch = sText[ n ];
    if( vsClass[ n ] === "m" ){ continue;}
    if( vsClass[ n ] === "j" && reCharSpace.test( ch )){
      if( vsClass[ n - 1 ] !== "j"
        || !reCharSpace.test( sText[ n - 1 ] )
      ){
        sOut += " ";
      }
      bGap = false;
      continue;
    }
    if( vsClass[ n ] === "c" && reCharSpace.test( ch )){
      bGap = true;
      continue;
    }
    if( bGap && reCharWord.test( sOut.slice( -1 ))
      && reCharWord.test( ch )
    ){
      sOut += " ";
    }
    bGap = false;
    sOut += ch;
  }
  return sOut;
};

module.exports = { fsCodeNormal };
