"use strict";

// @implements s-xhlwiw
// @implements s-l3ebxd
// @implements s-0riyhq
// @implements s-i97tx5
// #im-1f96c9c1
// @tested-by #it-ysshej
// @tested-by #ut-xft0eq
const fsReasonForLine = ( aModel, asPathImpl, aLine ) => {
  const vaMarker = aModel.avaMarkerForId.get( aLine.sId ) || [];
  if( vaMarker.length === 0 ){ return "no such statement";}
  if( vaMarker.length > 1 ){
    return "marked at " + vaMarker.length + " places";
  }
  if( vaMarker[ 0 ].sType !== "s" ){ return "not a statement";}
  if( vaMarker[ 0 ].sHash !== aLine.sHash ){ return "stale proposal";}
  return asPathImpl.has( aLine.sPath ) ? null : "no implementation file";
};

// @implements s-ck7s5x
// @implements s-gj3tfl
// @implements s-pzjwup
// @implements s-cgc0vb
// #im-eea68e81
// @tested-by #it-a2abt2
// @tested-by #it-ysshej
// @tested-by #it-wduoqq
// @tested-by #ut-vgyia2
const faValidatedLines = ({
  aModel, asPathImpl, fsPathRel, sPathConfirm, vaLine
}) => {
  const asKey = new Set();
  const vaAccepted = [];
  const vaRefused = [];
  vaLine.filter(( aLine ) => aLine.sVerdict === "y" ).forEach(( aLine ) => {
    const aNormalized = { ...aLine, sPath: fsPathRel( aLine.sPath ) };
    const sKey = aNormalized.sId + "@" + aNormalized.sHash + " "
      + aNormalized.sPath;
    if( asKey.has( sKey )){ return;}
    asKey.add( sKey );
    const sReason = fsReasonForLine( aModel, asPathImpl, aNormalized );
    if( sReason === null ){
      vaAccepted.push( aNormalized );
    } else{
      vaRefused.push({
        sWhere: sPathConfirm + ":" + aNormalized.nLine,
        sReason
      });
    }
  });
  return { vaAccepted, vaRefused };
};

module.exports = { fsReasonForLine, faValidatedLines };
