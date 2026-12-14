"use strict";

// @implements s-0d5vk9
// @tested-by #ut-vn7m4c
// #im-053f72c2
const fvnLineStart = ( vsLine ) => {
  const vnLineStart = [ 0 ];
  vsLine.forEach(( sLine ) => {
    vnLineStart.push(
      vnLineStart[ vnLineStart.length - 1 ] + sLine.length + 1
    );
  });
  return vnLineStart;
};

// @implements s-0d5vk9
// @tested-by #ut-a8p2ks
// #im-3212d074
const fnLineAt = ( vnLineStart, nOffset ) => {
  let nLow = 0;
  let nHigh = vnLineStart.length - 1;
  while( nLow < nHigh ){
    const nMid = Math.ceil(( nLow + nHigh ) / 2 );
    if( vnLineStart[ nMid ] <= nOffset ){ nLow = nMid;}
    else{ nHigh = nMid - 1;}
  }
  return nLow;
};

// @implements s-2rv8zj
// #im-0c585736
// @tested-by #ut-06hg54
// @tested-by #ut-by2q7l
const fbCommentContainsOffset = ( sText, anComment, nOffset ) => {
  for( const nStart of anComment ){
    if( nStart > nOffset ){ continue;}
    let nEnd;
    if( sText.startsWith( "//", nStart ) || sText[ nStart ] === "#" ){
      nEnd = sText.indexOf( "\n", nStart );
      if( nEnd < 0 ){ nEnd = sText.length;}
    }
    else if( sText.startsWith( "/*", nStart )){
      let nDepth = 1;
      nEnd = nStart + 2;
      while( nEnd < sText.length && nDepth > 0 ){
        if( sText.startsWith( "/*", nEnd )){
          nDepth++;
          nEnd += 2;
        }
        else if( sText.startsWith( "*/", nEnd )){
          nDepth--;
          nEnd += 2;
        }
        else{
          nEnd++;
        }
      }
    }
    else if( sText.startsWith( "<!--", nStart )){
      nEnd = sText.indexOf( "-->", nStart + 4 );
      nEnd = nEnd < 0 ? sText.length : nEnd + 3;
    }
    else{
      continue;
    }
    if( nOffset < nEnd ){ return true;}
  }
  return false;
};

// @implements s-7n2p4c
// @tested-by #ut-dv68hf
// #im-3da7ecce
const fsWords = ( sText ) => (
  sText.split( " " ).slice( 0, 8 ).join( " " )
);

module.exports = {
  fvnLineStart, fnLineAt, fbCommentContainsOffset, fsWords
};
