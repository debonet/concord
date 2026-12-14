"use strict";

const { fsNormal, fsHashForText } = require( "./artifact-text-identity.js" );
const { fvnLineStart } = require( "./source-text-utilities.js" );
const { faRefParsed } = require( "./specification-roots.js" );

// Parser factory.
// @implements s-12f8a3
// @implements s-5a2d71
// @tested-by #ut-abc123
// #im-5718df53
const faParser = ({ aMarkdownStructure, aReferenceSyntax }) => {
  const aHelper = {
    ...aMarkdownStructure,
    ...aReferenceSyntax
  };
  const {
    fvsKindForLines, fvaBlockForKind, faTextForBlock,
    fsSlugForHeading, fbCompleteForLines, fvaFenceUnclosed,
    faTokenAt, reInclusionOpen, reInclusionToken, reInclusionId,
    reStableLineId, rePartLabel, sTypeLine, sTypeTargeted, fsTypeLine,
    fsOnType, fsKindForTarget, reH2Exempt, reWordChar, fvnMarkerForText,
    fvtSpanForText, fbInSpan
  } = aHelper;
  const fnLevelHeading = aMarkdownStructure.fnLevelHeading;

  const sReasonPartList = (
    "part list: --split-parts splits it into derived statements"
  );
  const cWordOpening = 8;
  const fsWords = ( sText ) => (
    sText.split( " " ).slice( 0, cWordOpening ).join( " " )
  );

  // @implements s-tv24sx
  // #im-fed5d0ea
  // @tested-by #ut-t697u4
  const fvxH2ForLine = ( vsLine, vsKind ) => {
    let sH2 = null;
    return vsLine.map(( sLine, n ) => {
      const nLevel = vsKind[ n ] === "heading" ? fnLevelHeading( sLine ) : 0;
      if( nLevel === 2 ){ sH2 = sLine;}
      else if( nLevel === 1 && sH2 !== null ){ sH2 = "";}
      return sH2;
    });
  };

  // @implements s-gry2es
  // @implements s-2k6v9x
  // #im-c2b1ee2c
  // @tested-by #it-wgmsvs
  // @tested-by #ut-br7fyo
  const fsReasonMalformed = ( aToken, aBlock, sText ) => {
    if( !aToken.bWell && !sTypeLine.includes( aToken.sType )){
      return "malformed: no line type " + aToken.sType;
    }
    return (
      !aToken.bWell
      || !aToken.bClosed
      || aBlock.sKind === "heading"
      || sText === ""
    ) ? "malformed" : null;
  };

  // @implements s-en1xk7
  // @implements s-9zllrl
  // @implements s-7h4j0s
  // #im-77c04481
  // @tested-by #it-ba240n
  // @tested-by #it-hwfuk6
  // @tested-by #it-wuv5kc
  // @tested-by #ut-besv7r
  const fsReasonForTargetForm = ( sTarget ) => {
    if( sTarget === "" ){ return "empty target";}
    return fsKindForTarget( sTarget ) === null
      ? "target " + sTarget + " in no known form"
      : null;
  };

  // @implements s-7h4j0s
  // @implements s-w75973
  // @implements s-yt94mj
  // #im-b514cf73
  // @tested-by #ut-qltua6
  // @tested-by #ut-27ttx9
  // @tested-by #it-hwfuk6
  // @tested-by #it-wuv5kc
  // @tested-by #it-hcsjkf
  // @tested-by #it-ba240n
  const fvsReasonForTargets = ( aToken ) => {
    if( !sTypeTargeted.includes( aToken.sType )){
      return aToken.sTargets === null
        ? [] : [ fsOnType( "target list", aToken.sType )];
    }
    if( aToken.sTargets === null ){
      return [ "no target list on a line of type " + fsTypeLine( aToken.sType )];
    }
    return aToken.sTargets.split( "," )
      .map( fsReasonForTargetForm ).filter( Boolean );
  };

  // @implements s-johg6m
  // #im-bf92b67c
  // @tested-by #it-8znvj6
  // @tested-by #ut-52ddkx
  const fsReasonForAudienceLabels = ( vsLabel ) => {
    if( vsLabel.includes( "" )){ return "audience list holds an empty label";}
    if( !vsLabel.every(( sLabel ) => rePartLabel.test( sLabel ))){
      return "audience list holds a label in another form";
    }
    return new Set( vsLabel ).size < vsLabel.length
      ? "audience list names a label twice" : null;
  };

  // @implements s-johg6m
  // #im-37baa45e
  // @tested-by #ut-nz4r24
  const fvsReasonForAudience = ( aToken ) => {
    if( aToken.sType !== "g" ){
      return aToken.sFor === null
        ? [] : [ fsOnType( "audience list", aToken.sType )];
    }
    if( aToken.sFor === null ){ return [ "guidance with no audience list" ];}
    const sReason = fsReasonForAudienceLabels( aToken.sFor.split( "," ));
    return sReason === null ? [] : [ sReason ];
  };

  // @implements s-5ljuu2
  // #im-e17ef17d
  // @tested-by #ut-lkces1
  const sViaPrompt = "prompt";
  const fsReasonForVia = ( aToken ) => {
    if( aToken.sVia === null ){ return null;}
    if( aToken.sType !== "g" ){ return fsOnType( "via= flag", aToken.sType );}
    if( aToken.sVia !== sViaPrompt ){
      return "via= value " + aToken.sVia + " is not " + sViaPrompt;
    }
    return aToken.bViaEarly && aToken.sFor !== null
      ? "via= before the audience list" : null;
  };

  // @implements s-bzlx4r
  // #im-0ae5b145
  // @tested-by #it-x0ohf0
  // @tested-by #it-gaoaym
  // @tested-by #ut-cwx9cc
  const fvsReasonForSupersededBy = ( aToken ) => {
    if( aToken.sSupersededBy === null ){ return [];}
    if( aToken.sType !== "m" ){
      return [ "superseded-by attribute may only be carried by a motive" ];
    }
    if( !aToken.bClosed ){
      return [ "malformed or repeated superseded-by attribute" ];
    }
    return reStableLineId.test( aToken.sSupersededBy )
      ? [] : [ "superseded-by must name a complete motive id" ];
  };

  // @implements s-k4mfcb
  // #im-9723a1d8
  // @tested-by #it-g64rwx
  // @tested-by #ut-rvgtn9
  const fbViaPrompt = ( aToken ) => (
    aToken.sVia !== null && fsReasonForVia( aToken ) === null
  );
  // @implements s-s0x8ie
  // @implements s-ni7ark
  // @implements s-xo5d9n
  // #im-4ab42473
  // @tested-by #it-fjgk6r
  // @tested-by #it-bgnkkl
  // @tested-by #ut-zqy7fu
  const fsReasonForSurface = ( aToken, cInclusion ) => {
    if( aToken.sSurface === null ){ return null;}
    if( aToken.sType !== "s" ){ return fsOnType( "surface flag", aToken.sType );}
    if( aToken.sSurface === "" ){ return "surface flag with an empty label";}
    if( aToken.sSurface.includes( "," )){
      return "surface flag with more than one label";
    }
    if( !rePartLabel.test( aToken.sSurface )){
      return "surface flag with a label in another form";
    }
    return cInclusion === 0
      ? "surface flag on a statement with no inclusion" : null;
  };

  // @implements s-johg6m
  // @implements s-6dpng1
  // @implements s-ni7ark
  // @implements s-xo5d9n
  // @tested-by #it-8znvj6
  // @tested-by #it-jp0kz1
  // @tested-by #it-bgnkkl
  // @tested-by #ut-7k5axf
  // @implements s-8p4n1c
  // @tested-by #ut-7k5axf
  // @implements s-4m6qz8
  // @tested-by #it-9hy0dv
  // @tested-by #ut-7k5axf
  // #im-8fec2278
  const fvsReasonForAttr = ( aToken, cInclusion ) => [
    aToken.sParts === null ? null : sReasonPartList,
    fsReasonForSurface( aToken, cInclusion ),
    aToken.sType !== "s" && aToken.bProbe
      ? fsOnType( "probe flag", aToken.sType ) : null,
    aToken.sType !== "s" && aToken.bNotImplemented
      ? fsOnType( "not-yet-implemented flag", aToken.sType ) : null,
    aToken.bNotImplemented && /^s-\?/.test( aToken.sIdPart )
      ? "not-yet-implemented flag on a placeholder" : null,
    fsReasonForVia( aToken )
  ].filter( Boolean ).concat(
    fvsReasonForTargets( aToken ), fvsReasonForAudience( aToken ),
    fvsReasonForSupersededBy( aToken )
  );

  // @implements s-ixasv4
  // #im-6a749d5d
  // @tested-by #ut-gif6tj
  const faSegAt = ( vaSeg, nPos ) => (
    vaSeg.filter(( aSeg ) => aSeg.nStart <= nPos ).pop()
  );
  // @implements s-ixasv4
  // #im-2d03904e
  // @tested-by #ut-swi91n
  const fnOffsetAt = ( aCtx, aBlock, nPos ) => {
    const aSeg = faSegAt( aBlock.vaSeg, nPos );
    return aCtx.vnLineStart[ aSeg.nLine ] + aSeg.nCol + nPos - aSeg.nStart;
  };

  // @implements s-ixasv4
  // @implements s-3vhy40
  // #im-74fb4cf8
  // @tested-by #ut-bwfdan
  // @tested-by #ut-f3yls7
  const faInclusionAt = ( aCtx, aBlock, nPos, nStart ) => {
    reInclusionToken.lastIndex = nPos;
    const vsGroup = reInclusionToken.exec( aBlock.sText );
    return {
      sWritten: vsGroup[ 0 ],
      aRef: vsGroup[ 2 ] !== undefined && reInclusionId.test( vsGroup[ 1 ])
        ? faRefParsed( vsGroup[ 1 ]) : null,
      sPath: aCtx.sPath,
      nLine: faSegAt( aBlock.vaSeg, nPos ).nLine + 1,
      nOffset: fnOffsetAt( aCtx, aBlock, nPos ),
      nRel: nPos - nStart
    };
  };

  // @implements s-ixasv4
  // @implements s-8ej89k
  // @implements s-yallh6
  // #im-aee15b75
  // @tested-by #it-drbjys
  // @tested-by #ut-kqt3xa
  // @tested-by #ut-58xsx6
  const fvaInclusionForText = ( aCtx, aBlock, nStart, nEnd ) => {
    const vtSpan = fvtSpanForText( aBlock.sText );
    return Array.from(
      aBlock.sText.slice( 0, nEnd ).matchAll( reInclusionOpen ),
      ( vs ) => vs.index
    )
      .filter(( nPos ) => nPos >= nStart && !fbInSpan( vtSpan, nPos ))
      .map(( nPos ) => faInclusionAt( aCtx, aBlock, nPos, nStart ));
  };

  // @implements s-eab7vh
  // @implements s-m176ue
  // @implements s-yyli5x
  // @implements s-k4mfcb
  // @implements s-gry2es
  // @implements s-ar1i87
  // @implements s-ilmml1
  // @implements s-6dpng1
  // @implements s-m3nvmc
  // @implements s-s0vyhy
  // @implements s-r1opde
  // @implements s-vwf1wr
  // @implements s-y1fknl
  // @implements s-06hocw
  // #im-5782cc85
  // @tested-by #it-h2qwih
  // @tested-by #it-hwfuk6
  // @tested-by #it-rf1p53
  // @tested-by #it-g64rwx
  // @tested-by #it-ugczvo
  // @tested-by #it-jp0kz1
  // @tested-by #it-dsrdgm
  // @tested-by #it-x2za6w
  // @tested-by #it-wgmsvs
  // @tested-by #it-fcd4cr
  // @tested-by #it-zx549b
  // @tested-by #it-n8crnv
  // @tested-by #it-yhdny5
  // @tested-by #it-bl91kn
  // @tested-by #it-fjgk6r
  // @tested-by #it-alzn0v
  // @tested-by #it-156vkp
  // @tested-by #ut-dsuabo
  // @tested-by #ut-9rlv7h
  // @tested-by #ut-o4818c
  // @tested-by #ut-cjykli
  const faMarkerAt = ( aCtx, aBlock, vnMarker, nMarker ) => {
    const nPos = vnMarker[ nMarker ];
    const aToken = faTokenAt( aBlock.sText, nPos );
    const nEnd = nMarker + 1 < vnMarker.length
      ? vnMarker[ nMarker + 1 ]
      : aBlock.sText.length;
    const nStart = nPos + aToken.sToken.length;
    const sTextRaw = aBlock.sText.slice( nStart, nEnd );
    const sText = fsNormal( sTextRaw );
    const bPlaceholder = aToken.bWell && aToken.sLabel !== null;
    const aSeg = faSegAt( aBlock.vaSeg, nPos );
    const vaInclusion = aToken.sType === "s"
      ? fvaInclusionForText( aCtx, aBlock, nStart, nEnd )
      : [];
    const sReasonMalformed = fsReasonMalformed( aToken, aBlock, sText );
    return {
      ...aToken,
      sPath: aCtx.sPath,
      nLine: aSeg.nLine + 1,
      nOffset: fnOffsetAt( aCtx, aBlock, nPos ),
      nBlock: aBlock.nBlock,
      nPosBlock: nPos,
      nEndBlock: nEnd,
      sId: aToken.bWell && !bPlaceholder ? aToken.sIdPart : null,
      bPlaceholder: bPlaceholder && aToken.bClosed,
      bMalformed: sReasonMalformed !== null,
      sReasonMalformed,
      vsReasonAttr: fvsReasonForAttr( aToken, vaInclusion.length ),
      bViaPrompt: fbViaPrompt( aToken ),
      sTextRaw,
      vaInclusion,
      sText,
      sTextIncluded: sText,
      sHash: fsHashForText( sText )
    };
  };

  // @implements s-eab7vh
  // @implements s-8yzzoh
  // @implements s-ilmml1
  // #im-188634db
  // @tested-by #ut-wz476i
  const fvaMarkerForBlock = ( aCtx, aBlock ) => {
    const vnMarker = fvnMarkerForText( aBlock.sText );
    return vnMarker.map(( nPos, nMarker ) => (
      faMarkerAt( aCtx, aBlock, vnMarker, nMarker )
    ));
  };

  // @implements s-ilmml1
  // #im-148160e2
  // @tested-by #ut-5gx7od
  const fsLeadForBlock = ( aBlock ) => {
    const vnMarker = fvnMarkerForText( aBlock.sText );
    return fsNormal(
      vnMarker.length === 0 ? aBlock.sText : aBlock.sText.slice( 0, vnMarker[ 0 ])
    );
  };

  // @implements s-b1flmr
  // @implements s-tv24sx
  // #im-c17cb497
  // @tested-by #it-dsrdgm
  // @tested-by #it-4pf28d
  // @tested-by #it-x3ckhj
  // @tested-by #ut-o7ooy1
  const fbShaped = ( aCtx, aBlock, sLead ) => {
    const nFirst = aBlock.vnLine[ 0 ];
    const sH2 = aCtx.vxH2[ nFirst ];
    return (
      ( aBlock.sKind === "paragraph" || aBlock.sKind === "bullet" )
      && sH2 !== null
      && !reH2Exempt.test( sH2 )
      && reWordChar.test( sLead )
      && !sLead.endsWith( ":" )
    );
  };

  // @implements s-tv24sx
  // #im-7fc41977
  // @tested-by #it-ljun1t
  // @tested-by #ut-e06g18
  const fvaUnmarkedForBlocks = ( aCtx, vaBlock ) => (
    vaBlock
      .map(( aBlock ) => ({ aBlock, sLead: fsLeadForBlock( aBlock ) }))
      .filter(( aEntry ) => fbShaped( aCtx, aEntry.aBlock, aEntry.sLead ))
      .map(( aEntry ) => ({
        sPath: aCtx.sPath,
        nLine: aEntry.aBlock.vnLine[ 0 ] + 1,
        sWords: fsWords( aEntry.sLead )
      }))
  );

// @implements s-tv24sx
// @implements s-65d3a4
// @implements s-8f7a24
// @implements s-pbmpz2
// @implements s-4h7j2k
// #im-5a46ffc7
// @tested-by #ut-7ewk1d
// @tested-by #it-4pf28d
// @tested-by #it-x3ckhj
// @tested-by #it-ljun1t
// @tested-by #ut-nerga1
// @tested-by #ut-eh8z0s
// @tested-by #ut-aqi2wu
const faParseSpec = ( aSpec ) => {
  const vsLine = aSpec.sText.split( "\n" );
  const vsKind = fvsKindForLines( vsLine );
  const aCtx = {
    sPath: aSpec.sPath,
    vnLineStart: fvnLineStart( vsLine ),
    vxH2: fvxH2ForLine( vsLine, vsKind )
  };
  const vaBlock = fvaBlockForKind( vsKind )
    .map(( aBlock, nBlock ) => ({
      ...faTextForBlock( aBlock, vsLine ), nBlock
    }));
  return {
    sPath: aSpec.sPath,
    sText: aSpec.sText,
    vsLine,
    vsKind,
    vaBlock,
    asSlug: new Set( vsLine
      .filter(( sLine, n ) => vsKind[ n ] === "heading" )
      .map( fsSlugForHeading )),
    bComplete: fbCompleteForLines( vsLine ),
    vaFenceUnclosed: fvaFenceUnclosed( aSpec.sPath, vsLine, vsKind ),
    vaMarker: vaBlock.flatMap(( aBlock ) => fvaMarkerForBlock( aCtx, aBlock )),
    vaUnmarked: fvaUnmarkedForBlocks( aCtx, vaBlock )
  };
}
// @implements s-1e92cb
// @implements s-63cb8e
// @tested-by #ut-7mqbor
// #im-8f5dbca1
  return { faParseSpec };
};

module.exports = { faParser };
