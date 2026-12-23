"use strict";

const reHeading = /^(#{1,6})\s/;
// @implements s-w2msh4
// #im-240bffb7
// @tested-by #it-zx549b
// @tested-by #ut-lsj8rg
const reFenceOpen = /^\s*(`{3,}|~{3,})/;
const reFenceClose = /^\s*(`{3,}|~{3,})\s*$/;
const reTableRow = /^\s*\|/;
const reBlockBullet = /^\s*(?:[*+-]|\d+[.)])(?= )/;
const reQuoteLead = /^\s*>(?:\s*>)*/;
const reTitle = /^#\s/;
const reH2Exempt = /^##\s+(?:Purpose|Dependencies)\b/;
const reWordChar = /[\p{L}\p{N}]/u;
const reSlugGap = /[^\p{L}\p{N}]+/gu;
const reSlugEdge = /^-+|-+$/g;
const reTickRun = /`+/g;

// @implements s-ytmdql
// @implements s-mm67bx
// #im-b9cdeb34
// @tested-by #ut-9hfpdh
// @tested-by #it-fcd4cr
const fvtSpanForText = ( sText ) => {
  const vtRun = Array.from(
    sText.matchAll( reTickRun ), ( vs ) => [ vs.index, vs[ 0 ].length ]
  );
  const vtSpan = [];
  for( let n = 0; n < vtRun.length; n++ ){
    const nClose = vtRun.findIndex(( tRun, nRun ) => (
      nRun > n && tRun[ 1 ] === vtRun[ n ][ 1 ]
    ));
    if( nClose >= 0 ){
      vtSpan.push([ vtRun[ n ][ 0 ], vtRun[ nClose ][ 0 ], vtRun[ n ][ 1 ]]);
      n = nClose;
  }}
  return vtSpan;
};

const fbInSpan = ( vtSpan, nPos ) => vtSpan.some(( tSpan ) => (
  nPos >= tSpan[ 0 ] && nPos < tSpan[ 1 ] + tSpan[ 2 ]
));

const fnLevelHeading = ( sLine ) => {
  const vsGroup = sLine.match( reHeading );
  return vsGroup === null ? Infinity : vsGroup[ 1 ].length;
};

// @implements s-jg7ill
// #im-5e1fa327
// @tested-by #it-zx549b
// @tested-by #ut-hcytvf
const fsFenceAfter = ( sLine, sFence ) => {
  if( sFence === null ){
    const vsGroup = sLine.match( reFenceOpen );
    return vsGroup === null ? null : vsGroup[ 1 ];
  }
  const vsGroup = sLine.match( reFenceClose );
  const bClose = (
    vsGroup !== null
    && vsGroup[ 1 ][ 0 ] === sFence[ 0 ]
    && vsGroup[ 1 ].length >= sFence.length
  );
  return bClose ? null : sFence;
};

// @implements s-b1flmr
// #im-ffe81aa5
// @tested-by #it-dsrdgm
// @tested-by #ut-p14r9v
const fsKindForLine = ( sLine, sFence ) => {
  if( sFence !== null || reFenceOpen.test( sLine )){ return "fence";}
  if( sLine.trim() === "" ){ return "blank";}
  if( reHeading.test( sLine )){ return "heading";}
  if( reTableRow.test( sLine )){ return "table";}
  return reBlockBullet.test( sLine ) ? "bullet" : "text";
};

const fbBlockEnds = ( sLine ) => (
  sLine.trim() === ""
  || reHeading.test( sLine )
  || reTableRow.test( sLine )
  || reBlockBullet.test( sLine )
);

// @implements s-pwxuov
// @implements s-ytmdql
// #im-470f5c42
// @tested-by #it-fcd4cr
// @tested-by #ut-70ss1m
const fbLineInSpan = ( vsOpen, vsLine, nLine ) => {
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nLine && fbBlockEnds( sLine )
  ));
  const sBefore = vsOpen.join( "\n" ) + "\n";
  const sText = sBefore + vsLine.slice(
    nLine, nEnd < 0 ? vsLine.length : nEnd
  ).join( "\n" );
  return fbInSpan( fvtSpanForText( sText ), sBefore.length );
};

const fvsOpenAfter = ( vsOpen, sKind, sLine ) => {
  if( sKind === "bullet" ){ return [ sLine ];}
  if( sKind !== "text" ){ return null;}
  return vsOpen === null ? [ sLine ] : vsOpen.concat( sLine );
};

// @implements s-jg7ill
// @implements s-pwxuov
// @implements s-ytmdql
// #im-ca67fc8c
// @tested-by #it-fcd4cr
// @tested-by #it-zx549b
// @tested-by #ut-46ml4p
const fvsKindForLines = ( vsLine ) => {
  let sFence = null;
  let vsOpen = null;
  return vsLine.map(( sLine, nLine ) => {
    const bSpan = (
      sFence === null
      && vsOpen !== null
      && reFenceOpen.test( sLine )
      && fbLineInSpan( vsOpen, vsLine, nLine )
    );
    const sKind = bSpan ? "text" : fsKindForLine( sLine, sFence );
    if( !bSpan ){ sFence = fsFenceAfter( sLine, sFence );}
    vsOpen = fvsOpenAfter( vsOpen, sKind, sLine );
    return sKind;
  });
};

// @implements s-ilmml1
// #im-92f7e8f6
// @tested-by #ut-tlw5xs
const fvaBlockForKind = ( vsKind ) => {
  const vaBlock = [];
  let aOpen = null;
  vsKind.forEach(( sKind, nLine ) => {
    if( sKind === "text" && aOpen !== null ){ aOpen.vnLine.push( nLine );}
    else if( sKind === "fence" || sKind === "blank" ){ aOpen = null;}
    else{
      const aBlock = {
        sKind: sKind === "text" ? "paragraph" : sKind,
        vnLine: [ nLine ]
      };
      vaBlock.push( aBlock );
      aOpen = sKind === "bullet" || sKind === "text" ? aBlock : null;
  }});
  return vaBlock;
};

const fnColForLine = ( sLine, bBullet ) => {
  const vsQuote = sLine.match( reQuoteLead );
  const vsBullet = bBullet ? sLine.match( reBlockBullet ) : null;
  return Math.max(
    vsQuote === null ? 0 : vsQuote[ 0 ].length,
    vsBullet === null ? 0 : vsBullet[ 0 ].length
  );
};

// @implements s-ilmml1
// @tested-by #ut-g4f88n
// #im-e0a2361d
const faTextForBlock = ( aBlock, vsLine ) => {
  const vaSeg = [];
  let sText = "";
  aBlock.vnLine.forEach(( nLine, n ) => {
    const nCol = fnColForLine(
      vsLine[ nLine ], n === 0 && aBlock.sKind === "bullet"
    );
    if( n > 0 ){ sText += "\n";}
    vaSeg.push({ nLine, nCol, nStart: sText.length });
    sText += vsLine[ nLine ].slice( nCol );
  });
  return { ...aBlock, sText, vaSeg };
};

// @implements s-tv24sx
// #im-ba7d77cf
// @tested-by #it-4pf28d
// @tested-by #it-x3ckhj
// @tested-by #ut-isvcs7
const fbCompleteForLines = ( vsLine ) => {
  const nTitle = vsLine.findIndex(( sLine ) => reTitle.test( sLine ));
  if( nTitle < 0 ){ return false;}
  const sNext = vsLine.slice( nTitle + 1 )
    .find(( sLine ) => sLine.trim() !== "" );
  return sNext !== undefined && sNext.trimEnd() === "Statement ids: complete";
};

// @implements s-ul3zfe
// #im-842e2a3e
// @tested-by #ut-p64d9l
const fvaFenceUnclosed = ( sPath, vsLine, vsKind ) => {
  let sFence = null;
  let nOpen = -1;
  vsKind.forEach(( sKind, nLine ) => {
    if( sKind !== "fence" ){ return;}
    if( sFence === null ){ nOpen = nLine;}
    sFence = fsFenceAfter( vsLine[ nLine ], sFence );
  });
  return sFence === null
    ? []
    : [{ sPath, nLine: nOpen + 1, sText: vsLine[ nOpen ].trimEnd() }];
};

// @implements s-swch4h
// #im-b0c91cf0
// @tested-by #ut-cmerc1
const fsSlugForHeading = ( sLine ) => (
  sLine.replace( reHeading, "" ).toLowerCase()
    .replace( /[^\p{L}\p{N}]+/gu, "-" )
    .replace( /^-+|-+$/g, "" )
);

// @implements s-2b8e41
// @tested-by #ut-vv85ad
// #im-15e51c7b
module.exports = {
  reHeading, reFenceOpen, reFenceClose, reTableRow, reBlockBullet, reQuoteLead,
  reTitle, reH2Exempt, reWordChar, reSlugGap, reSlugEdge, fvtSpanForText,
  fbInSpan, fnLevelHeading, fsFenceAfter, fsKindForLine, fbBlockEnds,
  fbLineInSpan, fvsOpenAfter, fvsKindForLines, fvaBlockForKind, fnColForLine,
  faTextForBlock, fbCompleteForLines, fvaFenceUnclosed, fsSlugForHeading
};
