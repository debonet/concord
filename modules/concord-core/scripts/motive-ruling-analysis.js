"use strict";

const { fvtSpanForText, fbInSpan } = require(
  "../../artifact-model/scripts/artifact-markdown-structure.js"
);
const { fvnMarkerForText } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );

// @implements s-7m3p9c
// #im-1d6bc376
// @tested-by #ut-s8p1sp
const reRuling = /RULING \((?:CEO|architect)\)/g;
const reRulingWhole = /^RULING \((?:CEO|architect)\)$/;
const reRulingLead = /^[*\s]*/;
const fvaRulingForText = ( sText, nEnd ) => {
  const vtSpan = fvtSpanForText( sText );
  const nLead = sText.match( reRulingLead )[ 0 ].length;
  const sAfterLead = sText.slice( nLead );
  const sLead = sAfterLead.split( /\s+/, 1 )[ 0 ];
  const vaLead = reRulingWhole.test( sLead )
    ? [{ n: nLead, sLabel: sLead, bOpening: true }]
    : (() => {
      const vsTicks = sAfterLead.match( /^`+/ );
      if( vsTicks === null ){ return [];}
      const aSpan = vtSpan.find(( aSpan ) => (
        aSpan[ 0 ] === nLead && aSpan[ 2 ] === vsTicks[ 0 ].length
      ));
      if( aSpan === undefined ){ return [];}
      const sCode = sText.slice( aSpan[ 0 ] + aSpan[ 2 ], aSpan[ 1 ] );
      return reRulingWhole.test( sCode )
        ? [{ n: nLead, sLabel: sCode, bOpening: true }]
        : [];
    })();
  return vaLead.concat( Array.from( sText.matchAll( reRuling ), ( vs ) => ({
    n: vs.index,
    sLabel: vs[ 0 ],
    bOpening: vs.index === nLead
  })).filter(( aRuling ) => (
    aRuling.n < nEnd && !fbInSpan( vtSpan, aRuling.n )
  ))).sort(( a, b ) => a.n - b.n );
};

// @implements s-3p9v6c
// @implements s-263wnp
// @implements s-jmslkk
// #im-b4227b59
// @tested-by #ut-1q3v0j
const fsRulingForMarker = ( aMarker ) => {
  const vaRuling = fvaRulingForText( aMarker.sText, Infinity );
  if( aMarker.sType !== "m" ){
    if( vaRuling.length === 0 ){ return null;}
    return vaRuling[ 0 ].bOpening ? "opening" : "mid-line";
  }
  const bHasArch = ( aMarker.sList || "" ).split( "," ).includes( "arch" );
  return !bHasArch && vaRuling.some(( aRuling ) => (
    aRuling.sLabel === "RULING (architect)"
  )) ? "root list lacks arch" : null;
};

const fsIdShown = ( aMarker ) => aMarker.sId || "placeholder";

const fvaLineWell = ( aModel ) => aModel.vaMarker.filter(( aMarker ) => (
  !aMarker.bMalformed
));

// @implements s-9c1w5p
// @implements s-wc98ss
// #im-477849cb
// @tested-by #ut-bmae57
const fvaRulingForMarkers = ( aModel ) => fvaLineWell( aModel )
  .map(( aMarker ) => ({
    aMarker,
    sRuling: fsRulingForMarker( aMarker )
  }))
  .filter(( aEntry ) => aEntry.sRuling !== null)
  .map(( aEntry ) => ({
    sPath: aEntry.aMarker.sPath,
    nLine: aEntry.aMarker.nLine,
    sWhat: fsIdShown( aEntry.aMarker ) + "  " + aEntry.sRuling
  }));

// @implements s-9c1w5p
// @implements s-72fjkw
// #im-c541df54
// @tested-by #ut-ofv3l2
const fvaRulingForBlocks = ( aModel ) => aModel.vaSpecParsed.flatMap((
  aSpec
) => aSpec.vaBlock.flatMap(( aBlock ) => {
  const vnMarker = fvnMarkerForText( aBlock.sText );
  return fvaRulingForText(
    aBlock.sText, vnMarker.length === 0 ? Infinity : vnMarker[ 0 ]
  ).length === 0 ? [] : [{
    sPath: aSpec.sPath,
    nLine: aBlock.vnLine[ 0 ] + 1,
    sWhat: "unmarked"
  }];
}));

// @implements s-9c1w5p
// #im-da55a660
// @tested-by #ut-631vom
const fvaRulingForModel = ( aModel ) => fvaRulingForMarkers( aModel )
  .concat( fvaRulingForBlocks( aModel ))
  .sort(( a, b ) => (
    a.sPath.localeCompare( b.sPath ) || a.nLine - b.nLine
  ));

module.exports = {
  fvaRulingForText,
  fsRulingForMarker,
  fvaRulingForMarkers,
  fvaRulingForBlocks,
  fvaRulingForModel
};
