"use strict";

const crypto = require( "crypto" );

const sIdChar = "abcdefghijklmnopqrstuvwxyz0123456789";
const cIdChar = 6;

// @implements s-52a7c1
// @tested-by #ut-skjg8m
// #im-04b87864
const fasBodyTaken = ( vaSpec, aModel ) => {
  const reBodyAny = /[a-z]-([a-z0-9]{6})/g;
  return new Set(
    vaSpec
      .flatMap(( aSpec ) => Array.from(
        aSpec.sText.matchAll( reBodyAny ), ( vs ) => vs[ 1 ]
      ))
      .concat( aModel.vaMarker
        .map(( aMarker ) => aMarker.sBody )
        .filter( Boolean ))
  );
};

// @tested-by #ut-5usseh
class IdMinter {
  constructor( asBodyTaken ){
    this.asBodyTaken = asBodyTaken;
  }

  // @implements s-6c183b
  // @implements s-m69cme
  // @implements s-176x96
  // @implements s-2deigh
  // @implements s-2a7d9c
  // #im-8d917ab2
  // @tested-by #it-gqa607
  // @tested-by #it-oc61ng
  fsId( sType ){
    for(;;){
      const sBody = Array.from(
        { length: cIdChar },
        () => sIdChar[ crypto.randomInt( sIdChar.length )]
      ).join( "" );
      if( !this.asBodyTaken.has( sBody )){
        this.asBodyTaken.add( sBody );
        return sType + "-" + sBody;
      }
    }
  }
}

module.exports = { fasBodyTaken, IdMinter };
