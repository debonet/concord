"use strict";

const { fnLineAt } = require( "../../artifact-model/scripts/source-text-utilities.js" );

// @implements s-k9c32y
// #im-9d59058c
// @tested-by #it-63rc3z
// @tested-by #ut-kl9z6k
// @tested-by #ut-bcc8sv
const faGroupEnd = ( sText, nOpen ) => {
  let cDepth = 0;
  let chQuote = null;
  for( let n = nOpen; n < sText.length; n++ ){
    const ch = sText[ n ];
    if( chQuote !== null ){
      if( ch === "\\" ){ n++;}
      else if( ch === chQuote ){ chQuote = null;}
    }
    else if( ch === "\"" || ch === "'" || ch === "`" ){ chQuote = ch;}
    else if( ch === "(" || ch === "[" || ch === "{" ){ cDepth++;}
    else if( ch === ")" || ch === "]" || ch === "}" ){
      cDepth--;
      if( cDepth === 0 ){ return { nEnd: n + 1, bClosed: true };}
    }
  }
  return { nEnd: sText.length, bClosed: false };
};

const fnAfterGroup = ( sText, nOpen ) => faGroupEnd( sText, nOpen ).nEnd;

// @implements s-xctmyf
// #im-78ec81ad
// @tested-by #ut-o8pqox
const fnAfterTemplate = ( sText, nOpen ) => {
  for( let n = nOpen + 1; n < sText.length; n++ ){
    if( sText[ n ] === "\\" ){ n++;}
    else if( sText[ n ] === "`" ){ return n + 1;}
  }
};

// @implements s-k9c32y
// #im-954ee4fe
// @tested-by #ut-vwrshz
const fnAfterTable = ( sText, nOpen ) => (
  sText[ nOpen ] === "`"
    ? fnAfterTemplate( sText, nOpen )
    : fnAfterGroup( sText, nOpen )
);

const fnAfterSticky = ( re, sText, n ) => {
  re.lastIndex = n;
  return re.test( sText ) ? re.lastIndex : -1;
};

// @implements s-cwbb50
// #im-177bdda5
// @tested-by #ut-qzizvl
const ftLiteralAt = ( sText, nOpen ) => {
  const chQuote = sText[ nOpen ];
  if( chQuote !== "\"" && chQuote !== "'" && chQuote !== "`" ){ return null;}
  let sBody = "";
  for( let n = nOpen + 1; n < sText.length; n++ ){
    if( sText[ n ] === "\\" ){ sBody += sText[ ++n ] || "";}
    else if( sText[ n ] === chQuote ){ return [ sBody, n + 1 ];}
    else{ sBody += sText[ n ];}
  }
  return null;
};

// @implements s-dpoj4a
// @implements s-cwbb50
// #im-cdc12611
// @tested-by #it-6bej1q
// @tested-by #it-vmvsre
// @tested-by #ut-dfdyhb
// @tested-by #ut-xoqz88
// @tested-by #ut-niujq6
// @tested-by #ut-y9e2zh
const fsNameAt = ( sText, nOpen ) => {
  let tLiteral = ftLiteralAt( sText, nOpen );
  if( tLiteral === null ){ return null;}
  let sName = tLiteral[ 0 ];
  for(;;){
    const nNext = fnAfterSticky( reSpacePlus, sText, tLiteral[ 1 ] );
    tLiteral = nNext < 0 ? null : ftLiteralAt( sText, nNext );
    if( tLiteral === null ){ return sName;}
    sName += tLiteral[ 0 ];
  }
};

const reSpacePlus = /\s*\+\s*/y;
const reSpace = /\s*/y;

const fnOpenForCall = ( sMasked, vsGroup ) => {
  const nAfterCall = vsGroup.index + vsGroup[ 0 ].length;
  const nArg = vsGroup[ 2 ] === undefined
    ? nAfterCall
    : fnAfterTable( sMasked, fnAfterSticky( reSpace, sMasked, nAfterCall ));
  return fnAfterSticky( reSpace, sMasked, nArg );
};

// @implements s-62b8ec
// @implements s-8xr9d5
// @implements s-ns2gme
// @implements s-cwbb50
// @implements s-8t1m6p
// @implements s-9c3m7v
// @implements s-b3n5w9
// @implements s-q6d2h7
// @implements s-k4m9p2
// #im-f8ad3e8f
// @tested-by #it-ic8ws4
// @tested-by #it-80opte
// @tested-by #it-vmvsre
// @tested-by #it-brbxfb
// @tested-by #ut-eo4q0r
// @tested-by #ut-q7fhva
const faCallForMatch = ( aSource, vsGroup, bWrapper ) => {
  const nOpen = fnOpenForCall( aSource.sMasked, vsGroup );
  if( aSource.sMasked[ nOpen ] !== "(" ){ return null;}
  const sName = fsNameAt(
    aSource.sText, fnAfterSticky( reSpace, aSource.sMasked, nOpen + 1 )
  );
  if( bWrapper && sName === null ){ return null;}
  const nEnd = fnAfterGroup( aSource.sMasked, nOpen );
  return {
    sKind: vsGroup[ 1 ] === "describe" ? "describe" : "test",
    sName: sName === null ? "" : sName,
    sBody: aSource.sText.slice( vsGroup.index, nEnd ),
    nStart: vsGroup.index,
    nEnd,
    nLine: fnLineAt( aSource.vnLineStart, vsGroup.index )
  };
};

const fvaCallForRe = ( aSource, re, bWrapper ) => {
  const vaCall = [];
  for( const vsGroup of aSource.sMasked.matchAll( re )){
    if( vsGroup[ 2 ] !== undefined ){
      const nOpenTable = fnAfterSticky(
        reSpace, aSource.sMasked, vsGroup.index + vsGroup[ 0 ].length
      );
      if( nOpenTable >= 0
        && !faGroupEnd( aSource.sMasked, nOpenTable ).bClosed
      ){
        break;
      }
    }
    const aCall = faCallForMatch( aSource, vsGroup, bWrapper );
    if( aCall !== null ){ vaCall.push( aCall );}
  }
  return vaCall;
};

module.exports = { fvaCallForRe, faGroupEnd };
