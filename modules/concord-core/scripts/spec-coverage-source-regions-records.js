"use strict";

const { fsHashForText, fsNormal } = require( "../../artifact-model/scripts/artifact-text-identity.js" );

const fsHashForRegion = ( vsLine, nFirst, nLast ) => fsHashForText(
  fsNormal( vsLine.slice( nFirst - 1, nLast ).join( "\n" ))
);

const fsKeyForUnits = ( vnUnit ) => vnUnit.join( "," );

// @implements s-e31j3s
// #im-a925e025
// @tested-by #it-mxggnu
// @tested-by #it-rn1tjl
// @tested-by #it-lj2q22
// @tested-by #ut-zlznto
const fvaRegionForFile = ( sPath, sText, aasnUnit ) => {
  const vsLine = sText.split( "\n" );
  const vnLine = Array.from( aasnUnit.keys())
    .filter(( nLine ) => nLine >= 1 && nLine <= vsLine.length )
    .sort(( nA, nB ) => nA - nB );
  const vaRegion = [];
  vnLine.forEach(( nLine ) => {
    const vnUnit = Array.from( aasnUnit.get( nLine ))
      .sort(( nA, nB ) => nA - nB );
    const aLast = vaRegion[ vaRegion.length - 1 ];
    if( aLast !== undefined
      && fsKeyForUnits( aLast.vnUnit ) === fsKeyForUnits( vnUnit )
    ){
      aLast.nLast = nLine;
    }
    else{ vaRegion.push({ sPath, nFirst: nLine, nLast: nLine, vnUnit });}
  });
  return vaRegion.map(( aRegion ) => ({
    ...aRegion,
    sHash: fsHashForRegion( vsLine, aRegion.nFirst, aRegion.nLast )
  }));
};

module.exports = { fsHashForRegion, fvaRegionForFile };
