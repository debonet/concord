"use strict";

// @implements s-83jz6m
// @tested-by #ut-61cifn
// #im-e581eaa2
const faImplementationIdentityLine = ( sLine, bSide = false ) => {
  const sTrim = sLine.trim();
  let sValue = null;
  if( sTrim.startsWith( "#im-" ) && bSide ){ sValue = sTrim; }
  else{
    const vsMatch = [
      sTrim.match( /^(?:\/\/+|#)\s*(#im-[^\s]*)\s*$/ ),
      sTrim.match( /^\/\*\s*(#im-[^\s*]*)\s*\*\/\s*$/ ),
      sTrim.match( /^<!--\s*(#im-[^\s>]*)\s*-->\s*$/ )
    ].find( Boolean );
    sValue = vsMatch?.[ 1 ] || null;
  }
  if( sValue === null ){ return null; }
  const aIndent = sLine.match( /^\s*/ )[ 0 ];
  const sId = sValue.slice( 4 );
  let nIndent = 0;
  for( const ch of aIndent ){
    nIndent = ch === "\t" ? nIndent + 8 - nIndent % 8 : nIndent + 1;
  }
  return {
    sId: /^[a-f0-9]{8}$/.test( sId ) ? sId : null,
    bPlaceholder: sId === "?",
    bMalformed: !/^(?:[a-f0-9]{8}|\?)$/.test( sId ),
    nIndent
  };
};

module.exports = { faImplementationIdentityLine };
