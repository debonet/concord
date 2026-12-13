"use strict";

const faParser = ( a ) => {
  const {
    fvsKindForLines, fvnLineStart, fvxH2ForLine, fvaBlockForKind, faTextForBlock,
    fsSlugForHeading, fbCompleteForLines, fvaFenceUnclosed, fvaMarkerForBlock,
    fvaUnmarkedForBlocks, faSourceForText, fvaCallForSource, fsPosix,
    fvaTestIdentityMarker, faOwnerForComment, fvaRegionScope, fvaLinkForForm,
    aFormLink, aFormGuard, aFormImplements, fvaRefMisplacedForComment
  } = a;

// @implements s-tv24sx
// @implements s-4zc32o
// #im-5a46ffc7
// @tested-by #ut-7ewk1d
// @tested-by #it-4pf28d
// @tested-by #it-x3ckhj
// @tested-by #it-ljun1t
// @tested-by #ut-nerga1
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
// @implements s-62b8ec
// @implements s-tw3l62
// @implements s-eawgvu
// @implements s-cs9i6p
// @implements s-4o88k8
// @implements s-3klfsj
// @implements s-rkbz86
// @implements s-fiabr2
// @implements s-obz7rg
// @implements s-9ho983
// @implements s-k3nucf
// @implements s-sy7274
// @implements s-4zc32o
// #im-2ebd66ba
// @tested-by #it-mznspq
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #it-brbxfb
// @tested-by #it-5jqrjz
// @tested-by #it-u3h6uq
// @tested-by #it-bi81d3
// @tested-by #it-r2298f
// @tested-by #it-rjuxmq
// @tested-by #it-vewy0s
// @tested-by #it-xjngq2
// @tested-by #it-fifuae
// @tested-by #it-hnuja0
// @tested-by #ut-kzjkmk
// @tested-by #ut-data8a
// @tested-by #ut-fdwrt2
// @tested-by #ut-f37zbw
const faParseTest = ( aFile ) => {
  const aSource = faSourceForText(
    aFile.sText, aFile.sPath, aFile.bExplicitTest || false
  );
  const vaCall = fvaCallForSource( aSource );
  const aHeader = aSource.aHeader;
  const vnComment = Array.from( aSource.asnComment );
  return {
    sPath: fsPosix( aFile.sPath ),
    sText: aFile.sText,
    sSideProblem: aFile.sSideProblem || null,
    bSide: aFile.bSide || false,
    sPathSidecar: aFile.sPathSidecar,
    sTextSidecar: aFile.sTextSidecar,
    sTextTarget: aFile.sTextTarget,
    vaOverlayDirective: aFile.vaOverlayDirective,
    vnLineMap: aFile.vnLineMap,
    vaTestIdentity: fvaTestIdentityMarker( aSource, aFile ),
    vaCall,
    vaOwner: vnComment
      .map(( nComment ) => (
        faOwnerForComment( aSource, vaCall, aHeader, nComment )
      ))
      .filter( Boolean ),
    vaLink: fvaRegionScope(
      fvaLinkForForm( aSource, vnComment, aFormLink ), aFile.sText
    ),
    vaGuard: fvaRegionScope(
      fvaLinkForForm( aSource, vnComment, aFormGuard ), aFile.sText
    ),
    vaImplements: fvaRegionScope(
      fvaLinkForForm( aSource, vnComment, aFormImplements ),
      aFile.sText
    ),
    vaRefMisplaced: vnComment
      .flatMap(( nComment ) => fvaRefMisplacedForComment( aSource, nComment ))
  };
}
  return { faParseSpec, faParseTest };
};

module.exports = { faParser };
