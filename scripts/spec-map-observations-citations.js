"use strict";

const {
  reCitation, sCitationOpen, sClassComment, fzComparePlace
} = require( "./spec-map-observations-shared.js" );

const faCitation = ( sPath, nLine, nPos, sId, bRules ) => ({
  sPath, nLine, nPos, sId, bRules, sLine: sPath + ":" + nLine + "  " + sId
});

// @implements s-uhmye6
// #im-d15c35b2
// @tested-by #it-v28gdm
// @tested-by #it-c67w6t
// @tested-by #ut-jvvf7o
const fvaCitationForBlock = ( aCtx, aBlock, aKit ) => {
  const sText = aBlock.vnLine.map(( nLine ) => aCtx.vsLine[ nLine ])
    .join( "\n" );
  const vtSpan = aKit.fvtSpanForText( sText );
  const vnLineStart = aKit.fvnLineStart( sText.split( "\n" ));
  return Array.from( sText.matchAll( reCitation ))
    .filter(( vsGroup ) => !aKit.fbInSpan( vtSpan, vsGroup.index ))
    .map(( vsGroup ) => {
      const nLineBlock = aKit.fnLineAt( vnLineStart, vsGroup.index );
      return faCitation(
        aCtx.sPath,
        aBlock.vnLine[ nLineBlock ] + 1,
        vsGroup.index - vnLineStart[ nLineBlock ],
        vsGroup[ 1 ],
        aCtx.bRules
      );
    });
};

// @implements s-h01tkj
// #im-662c96bd
// @tested-by #it-v28gdm
// @tested-by #it-c67w6t
// @tested-by #ut-l2grl9
const fvaCitationForMarkdown = ( aFile, bRules, aKit ) => {
  if( !aFile.sText.includes( sCitationOpen )){ return [];}
  const vsLine = aFile.sText.split( "\n" );
  const aCtx = { sPath: aFile.sPath, vsLine, bRules };
  return aKit.fvaBlockForKind( aKit.fvsKindForLines( vsLine ))
    .flatMap(( aBlock ) => fvaCitationForBlock( aCtx, aBlock, aKit ));
};

// @implements s-f8jiyg
// #im-9dbf232f
// @tested-by #it-v28gdm
// @tested-by #it-c67w6t
// @tested-by #ut-apjg86
const fvaCitationForCode = ( aFile, aKit ) => {
  if( !aFile.sText.includes( sCitationOpen )){ return [];}
  const vsClass = aKit.fvsClassForFile( aFile.sPath, aFile.sText );
  const vnLineStart = aKit.fvnLineStart( aFile.sText.split( "\n" ));
  return Array.from( aFile.sText.matchAll( reCitation ))
    .filter(( vsGroup ) => (
      vsClass[ vsGroup.index ] === sClassComment
      && vsClass[ vsGroup.index + vsGroup[ 0 ].length - 1 ] === sClassComment
    ))
    .map(( vsGroup ) => {
      const nLine = aKit.fnLineAt( vnLineStart, vsGroup.index );
      return faCitation(
        aFile.sPath, nLine + 1, vsGroup.index - vnLineStart[ nLine ],
        vsGroup[ 1 ], false
      );
    });
};

const fvaFileExisting = ( vaFile ) => vaFile.filter(( aFile ) => (
  aFile.sText !== null
));

// @implements s-h01tkj
// @implements s-gk0bmt
// #im-3a52c801
// @tested-by #it-v28gdm
// @tested-by #it-c67w6t
// @tested-by #ut-4e63a8
const fvaCitation = ( aInput, aKit ) => aInput.vaSpec
  .flatMap(( aFile ) => fvaCitationForMarkdown( aFile, false, aKit ))
  .concat(
    fvaFileExisting( aInput.vaRules ).flatMap(( aFile ) => (
      fvaCitationForMarkdown( aFile, true, aKit )
    )),
    aInput.sTextObs === null
      ? []
      : fvaCitationForMarkdown({
        sPath: aInput.sPathObs, sText: aInput.sTextObs
      }, false, aKit ),
    aInput.vaCode.flatMap(( aFile ) => (
      aInput.aParseCache === undefined
        ? fvaCitationForCode( aFile, aKit )
        : aInput.aParseCache.fxParse(
          "observation-citations", aFile,
          ( aInputFile ) => fvaCitationForCode( aInputFile, aKit )
        )
    ))
  )
  .sort( fzComparePlace );

module.exports = {
  reCitation, fvaCitationForBlock, fvaCitationForMarkdown,
  fvaCitationForCode, fvaCitation
};
