"use strict";

const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );
const { faImplementationIdentityLine } = require(
  "./implementation-identity-syntax.js"
);

// @implements s-8c68b8
// @implements s-fbqdbv
// @tested-by #it-hnuja0
// @tested-by #ut-8ekv3q
// #im-16a16819
const faRegionIndent = ( aRef, vsLine ) => {
  const nLine = aRef.nRegionLine || aRef.nLine;
  const sLine = vsLine[ nLine - 1 ] || aRef.sText || "";
  let nCol = 0;
  for( const ch of sLine.match( /^\s*/ )?.[ 0 ] || "" ){
    nCol = ch === "\t" ? nCol + 8 - nCol % 8 : nCol + 1;
  }
  return nCol;
};

// @implements s-fbqdbv
// @implements s-lm68rf
// @implements s-p3w9kd
// @implements s-a6c2vz
// @implements s-0hg5qn
// @implements s-7tlfzo
// @implements s-3m6dwj
// @implements s-cs9i6p
// @implements s-01nsp8
// @implements s-obz7rg
// @implements s-9ho983
// @implements s-lgrhug
// @implements s-m544u1
// @implements s-coib03
// @implements s-5qkgm9
// @implements s-k6laav
// @implements s-5pv92m
// @implements s-kp5s9z
// #im-a6153213
// @tested-by #it-fxm9f7
// @tested-by #ut-urvldx
// @tested-by #ut-u9c5o4
// @tested-by #ut-q7m4xp
// @tested-by #it-5jqrjz
// @tested-by #it-gwlwsx
// @tested-by #it-u2xynh
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #it-u3h6uq
// @tested-by #it-bi81d3
// @tested-by #it-hnuja0
// @tested-by #it-kaorwk
// @tested-by #ut-w6c4aj
// @tested-by #ut-9m2q7x
// @tested-by #ut-w41tcv
// @tested-by #ut-2vicrm
const fvaRegionScope = (
  vaRef, sText, bFileWideHeader = false, vaHeaderRef = vaRef, bSide = false
) => {
  const vsLine = sText.split( "\n" );
  const nLineCount = vsLine.length - ( sText.endsWith( "\n" ) ? 1 : 0 );
  const vnLineStart = fvnLineStart( vsLine );
  const asHeaderLine = new Set();
  for( let n = 0; n < vsLine.length; n++ ){
    const sTrim = vsLine[ n ].trim();
    if( faImplementationIdentityLine( vsLine[ n ], bSide ) !== null ){
      continue;
    }
    if( n === 0 && sTrim.startsWith( "#!" ) ){ continue;}
    const vaAtLine = vaHeaderRef.filter(( aRef ) => (
      ( aRef.nRegionLine || aRef.nLine ) === n + 1
    ));
    if( vaAtLine.length > 0 && vaAtLine.every(( aRef ) => (
      aRef.sKind === "implements" || aRef.sKind === "tested-by"
        || aRef.sKind === "checks"
    ))){
      asHeaderLine.add( n + 1 );
      continue;
    }
    break;
  }
  const vaScoped = vaRef.map(( aRef ) => ({
    ...aRef,
    nScopeLine: aRef.nRegionLine || aRef.nLine,
    nIndent: faRegionIndent( aRef, vsLine )
  }));
  const vaGroup = [];
  vaScoped.sort(( aA, aB ) => aA.nScopeLine - aB.nScopeLine).forEach(( aRef ) => {
    let aGroup = vaGroup[ vaGroup.length - 1 ];
    const bGapBlank = aGroup !== undefined
      && vsLine.slice( aGroup.nLastLine, aRef.nScopeLine - 1 )
        .every(( sLine ) => sLine.trim() === ""
          || faImplementationIdentityLine( sLine, bSide ) !== null );
    if( aGroup === undefined || aGroup.nIndent !== aRef.nIndent
      || !bGapBlank
    ){
      aGroup = { nIndent: aRef.nIndent, nFirstLine: aRef.nScopeLine,
        nLastLine: aRef.nScopeLine, vaRef: [] };
      vaGroup.push( aGroup );
    }
    aGroup.nLastLine = aRef.nScopeLine;
    aGroup.vaRef.push( aRef );
  });
  const maGroup = new Map();
  vaGroup.forEach(( aGroup, n ) => {
    const nEndLine = vaGroup.slice( n + 1 )
      .find(( aNext ) => aNext.nIndent <= aGroup.nIndent )?.nFirstLine
      || nLineCount + 1;
    let nDirectiveEndLine = aGroup.nLastLine;
    while( nDirectiveEndLine < nLineCount ){
      const sLine = vsLine[ nDirectiveEndLine ] || "";
      if( faImplementationIdentityLine( sLine, bSide ) !== null ){
        nDirectiveEndLine += 1;
        continue;
      }
      const vaAtLine = vaHeaderRef.filter(( aRef ) => (
        ( aRef.nRegionLine || aRef.nLine ) === nDirectiveEndLine + 1
          && [ "implements", "tested-by", "checks" ].includes( aRef.sKind )
          && aRef.nIndent >= aGroup.nIndent
      ));
      if( vaAtLine.length === 0 ){ break;}
      nDirectiveEndLine += 1;
    }
    const nSourceStartLine = nDirectiveEndLine + 1;
    maGroup.set( aGroup, {
      nSourceStartLine,
      nSourceEndLine: nEndLine,
      nRegionStart: vnLineStart[ Math.min( nSourceStartLine - 1, vsLine.length ) ],
      nRegionEnd: vnLineStart[ Math.min( nEndLine - 1, vsLine.length ) ]
        ?? sText.length,
      bFileWide: false
    });
  });
  return vaScoped.flatMap(( aRef ) => {
    const aGroup = vaGroup.find(( aEntry ) => aEntry.vaRef.includes( aRef ));
    if( bFileWideHeader && asHeaderLine.has( aRef.nScopeLine ) ){
      return [{ ...aRef, nSourceStartLine: 1,
        nSourceEndLine: nLineCount + 1, nRegionStart: 0,
        nRegionEnd: sText.length, bFileWide: true }];
    }
    return [{ ...aRef, ...( maGroup.get( aGroup ) || {}) }];
  });
};

module.exports = {
  fvaRegionScope
};
