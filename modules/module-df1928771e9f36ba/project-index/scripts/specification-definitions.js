"use strict";

const { fsNormal } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { fsPlace, favxGrouped } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const { fvtSpanForText } = require( "../../artifact-model/scripts/artifact-markdown-structure.js" );

// @implements s-bmgkci
// @implements s-fgmj0s
// @implements s-irjox3
// #im-8457ba63
// @tested-by #ut-ktn8hp
const reTermBold = /^\*\*(.*?)\*\*/;
const reTermEnd = /[.:]$/;
const reMeaningLead = /^[\s\p{P}]+/u;
const faTermForText = ( sText ) => {
  const vsGroup = sText.match( reTermBold );
  if( vsGroup === null ){
    return { sReason: "definition does not open with its term in bold" };
  }
  const sTerm = vsGroup[ 1 ].trim().replace( reTermEnd, "" ).trim();
  const sMeaning = sText.slice( vsGroup[ 0 ].length )
    .replace( reMeaningLead, "" );
  if( sTerm === "" ){ return { sReason: "definition with an empty term" };}
  if( sMeaning === "" ){
    return { sReason: "definition with an empty meaning" };
  }
  return { sReason: null, sTerm };
};

const fsBlanked = ( sText, nStart, nEnd ) => (
  sText.slice( 0, nStart ) + " ".repeat( nEnd - nStart ) + sText.slice( nEnd )
);

// @implements s-ly5nn3
// @tested-by #ut-g0tg83
// #im-bc66f3bd
const fsTextForUse = ( aBlock, aMarkerOwn, aModel ) => {
  if( aMarkerOwn === null && aModel.aUseTextForBlock.has( aBlock )){
    return aModel.aUseTextForBlock.get( aBlock );
  }
  const sOwn = aMarkerOwn === null
    ? aBlock.sText
    : fsBlanked( aBlock.sText, aMarkerOwn.nPosBlock, aMarkerOwn.nEndBlock );
  const sTextUse = fsNormal( fvtSpanForText( sOwn ).reduce(( sAcc, tSpan ) => (
    fsBlanked( sAcc, tSpan[ 0 ], tSpan[ 1 ] + tSpan[ 2 ])
  ), sOwn ));
  if( aMarkerOwn === null ){
    aModel.aUseTextForBlock.set( aBlock, sTextUse );
  }
  return sTextUse;
};

// @implements s-ly5nn3
// #im-44c80624
// @tested-by #ut-47rtnw
const reEscape = /[.*+?^${}()|[\]\\]/g;
const freForTerm = ( sTerm ) => new RegExp(
  "(?<![\\p{L}\\p{N}])" + sTerm.replace( reEscape, "\\$&" )
  + "s?(?![\\p{L}\\p{N}])",
  "iu"
);

// @implements s-ly5nn3
// #im-97683d78
// @tested-by #ut-zu79d4
const fvaUseForTerm = ( aModel, aMarker, sTerm ) => {
  const reTerm = freForTerm( sTerm );
  return aModel.vaSpecParsed.flatMap(( aSpec ) => aSpec.vaBlock
    .filter(( aBlock ) => reTerm.test( fsTextForUse(
      aBlock,
      aSpec.sPath === aMarker.sPath && aBlock.nBlock === aMarker.nBlock
        ? aMarker
        : null,
      aModel
    )))
    .map(( aBlock ) => ({ sPath: aSpec.sPath, nLine: aBlock.vnLine[ 0 ] + 1 }))
  );
};

// @implements s-atk0wi
// #im-805354cf
// @tested-by #ut-ncxv4z
const fsReasonForDuplicateTerm = ( aEntry, vaSame ) => {
  const vaOther = vaSame.filter(( aOther ) => aOther !== aEntry );
  return vaOther.length === 0
    ? null
    : "term " + aEntry.sTerm + " also defined at "
      + vaOther.map(( aOther ) => fsPlace( aOther.aMarker )).join( ", " );
};

// @implements s-atk0wi
// #im-36afe3fc
// @tested-by #ut-6ywvpu
const reArticleLead = /^(?:the|an|a)\s+/i;
const fsKeyForTerm = ( sTerm ) => (
  sTerm.replace( reArticleLead, "" ).toLowerCase()
);

// @implements s-c05xna
// @implements s-atk0wi
// @implements s-43a71b
// #im-51f24fac
// @tested-by #it-n4gabt
// @tested-by #it-snokg5
// @tested-by #it-gj65ap
// @tested-by #ut-uskfwp
// @tested-by #ut-mjytnc
const fvaDefinitionForModel = ( aModel ) => {
  const vaEntry = aModel.vaMarker.filter(( aMarker ) => (
    !aMarker.bMalformed && aMarker.sType === "d"
  )).map(( aMarker ) => ({
    aMarker, ...faTermForText( aMarker.sText )
  }));
  const avaSameForTerm = favxGrouped(
    vaEntry.filter(( aEntry ) => aEntry.sReason === null ),
    ( aEntry ) => fsKeyForTerm( aEntry.sTerm ),
    ( aEntry ) => aEntry
  );
  return vaEntry.map(( aEntry ) => {
    if( aEntry.sReason !== null ){
      return { ...aEntry, bForm: false, vaUse: [], bValid: false };
    }
    const sReason = fsReasonForDuplicateTerm(
      aEntry, avaSameForTerm.get( fsKeyForTerm( aEntry.sTerm ))
    );
    const vaUse = fvaUseForTerm( aModel, aEntry.aMarker, aEntry.sTerm );
    return {
      ...aEntry,
      sReason,
      bForm: true,
      vaUse,
      bValid: sReason === null && vaUse.length > 0
    };
  });
};

module.exports = { fvaDefinitionForModel };
