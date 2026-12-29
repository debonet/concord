"use strict";

// @implements s-pyfix3
// @tested-by #ut-psen1t
// #im-7c4b91e2
const sDirectiveSentinel = "$$$CONCORD$$$";
const sDirectiveSentinelPattern = "\\$\\$\\$CONCORD\\$\\$\\$";

// @implements s-pyfix3
// @tested-by #ut-pse2nt
// #im-9d2f0a61
const fsDirectiveLine = ( sLine, nColumn ) => {
  const sComment = sLine.slice( nColumn );
  const sOpener = sComment.startsWith( "<!--" ) ? "<!--"
    : sComment.startsWith( "//" ) || sComment.startsWith( "/*" )
      ? sComment.slice( 0, 2 )
      : sComment.startsWith( "#" ) ? "#" : "";
  if( sOpener === "" ){ return sLine;}
  if(( sOpener === "/*" && !sComment.includes( "*/" ))
    || ( sOpener === "<!--" && !sComment.includes( "-->" ))){ return sLine;}
  const sAfter = sComment.slice( sOpener.length )
    .replace( /\s*(?:\*\/|-->)\s*$/, "" );
  return sLine.slice( 0, nColumn ) + sDirectiveSentinel + sAfter;
};

module.exports = {
  sDirectiveSentinel,
  sDirectiveSentinelPattern,
  fsDirectiveLine
};
