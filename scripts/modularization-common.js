"use strict";

const crypto = require( "crypto" );

const fsTestIdentityTag = ( sId, sKind ) => {
  const sPrefix = sKind === "unit" ? "ut-"
    : sKind === "integration" ? "it-" : null;
  const sClean = typeof sId === "string" ? sId.replace( /^#/, "" ) : "";
  return sPrefix !== null && sClean.startsWith( sPrefix )
    ? "#" + sClean : null;
};
const fsHash = ( aValue ) => crypto.createHash( "sha256" )
  .update( JSON.stringify( aValue )).digest( "hex" );
const fsId = ( aValue ) => "mod-" + fsHash( aValue ).slice( 0, 16 );
const fsModuleId = ( sAnchorImplementationId ) => "module-"
  + fsHash([ "module-anchor", sAnchorImplementationId ]).slice( 0, 16 );
const fss = ( vaValue ) => Array.from( new Set( vaValue.filter( Boolean ))).sort();
const fsModuleCompositionId = ( vsSpecId ) => "composition-"
  + fsHash( fss( vsSpecId )).slice( 0, 16 );
const fsModuleColor = ( sSeed, vsUsed = []) => {
  let nHue = parseInt( fsHash( sSeed ).slice( 0, 6 ), 16 ) % 360;
  const vsHueUsed = new Set( vsUsed.map(( sColor ) => (
    Number( sColor.match( /^hsl\((\d+)/ )?.[ 1 ])
  )));
  while( vsHueUsed.has( nHue )){ nHue = ( nHue + 37 ) % 360; }
  return "hsl(" + nHue + " 58% 43%)";
};
const fbOverlap = ( aA, aB ) => (
  ( aA.nSourceStartLine ?? aA.start_line ) <= ( aB.nSourceEndLine ?? aB.end_line )
  && ( aB.nSourceStartLine ?? aB.start_line ) <= ( aA.nSourceEndLine ?? aA.end_line )
);
const faRootsBySpec = ( aModel ) => {
  const maRoots = new Map();
  ( aModel.aRootRefs?.vaList || []).forEach(( aEntry ) => {
    if( aEntry.sReason !== null ){ return; }
    const sId = aEntry.aMarker?.sId;
    if( !sId ){ return; }
    maRoots.set( sId, fss(( aEntry.vaRef || [])
      .filter(( aRef ) => aRef.sReason === null && aRef.aTarget?.sType === "m")
      .map(( aRef ) => aRef.aTarget.sId )));
  });
  return maRoots;
};

module.exports = {
  fsTestIdentityTag, fsHash, fsId, fsModuleId, fsModuleCompositionId, fss,
  fsModuleColor, fbOverlap, faRootsBySpec
};
