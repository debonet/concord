"use strict";


// @implements s-z3q5vp
// #im-e04967f8
// @tested-by #ut-uvy7k1
const faSourceRegion = ( aFile, aRef ) => {
  const nStart = aRef.nSourceStartLine || 1;
  const nEnd = aRef.nSourceEndLine || nStart + 1;
  if( aFile.bSide ){
    const vsTarget = ( aFile.sTextTarget || "" ).split( "\n" );
    if( aRef.bSourceTargetRange ){
      return {
        nStartLine: nStart,
        sText: vsTarget.slice( nStart - 1, nEnd - 1 ).join( "\n" )
      };
    }
    const vaLine = ( aFile.vnLineMap || [] )
      .slice( nStart - 1, nEnd - 1 )
      .filter(( nLine ) => nLine !== null )
      .map(( nLine ) => ({ nLine, sText: vsTarget[ nLine - 1 ] || "" }));
    if( vaLine.length === 0 ){ return { nStartLine: nStart, sText: "" };}
    return {
      nStartLine: vaLine[ 0 ].nLine,
      sText: vaLine.map(( aLine ) => aLine.sText).join( "\n" )
    };
  }
  const vsSource = aFile.sText.split( "\n" );
  return {
    nStartLine: nStart,
    sText: vsSource.slice( nStart - 1, nEnd - 1 ).join( "\n" )
  };
};

module.exports = { faSourceRegion };

