"use strict";

const fvsSortedUnique = ( vs ) => Array.from( new Set( vs )).sort();

const faAttributionForUnits = ( vaUnit ) => ({
  vsTest: fvsSortedUnique( vaUnit.map(( aUnit ) => aUnit.sLabel )),
  vsTestTag: fvsSortedUnique(
    vaUnit.map(( aUnit ) => aUnit.sTag ).filter( Boolean )
  ),
  vsIdStmt: fvsSortedUnique( vaUnit.flatMap(( aUnit ) => aUnit.vsIdStmt )),
  vsOwner: fvsSortedUnique( vaUnit.flatMap(( aUnit ) => aUnit.vsOwner ))
});

// @implements s-2ievqg
// @tested-by #ut-vxpg6n
// #im-ce0c2230
const ffaAttributionCached = ( vaUnit ) => {
  const aaForKey = new Map();
  return ( vnUnit ) => {
    const sKey = vnUnit.join( "," );
    if( !aaForKey.has( sKey )){
      aaForKey.set( sKey, faAttributionForUnits(
        vnUnit.map(( nUnit ) => vaUnit[ nUnit ])
      ));
    }
    return aaForKey.get( sKey );
  };
};

module.exports = { ffaAttributionCached };
