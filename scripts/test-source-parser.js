"use strict";

const { fbCommentContainsOffset } = require( "./source-text-utilities.js" );

// Factory for parsed test-source helpers.
// @implements s-1acspc
// @implements s-qnds10
// #im-b70c7984
const faTestSourceParser = ({
  ftMaskForPath, fvnLineStart, faLanguageForPath, fnLineAt, reRunLine,
  aFormLink, aFormGuard, aFormImplements, fvaRegionScope,
  reOwnerText, reOwnerLine, reLinkPart, vtKindMisplacedInTest, fsPosix
}) => {
  // @implements s-p54hx2
  // @implements s-emy98y
  // #im-5b7ccf93
  // @tested-by #ut-iwdk68
  const fvaCallForSource = ( aSource ) => {
    const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
    return aLanguage === null ? [] : aLanguage.fvaTestUnit( aSource );
  };

  // @implements s-bnkk62
  // #im-df84b787
  // @tested-by #it-vepkio
  // @tested-by #ut-jym5fv
  const fbLineInHeader = ( aHeader, nLine ) => (
    nLine < aHeader.nLineCode && nLine >= aHeader.nLineDoc
  );

  // @implements s-91a6up
  // @tested-by #ut-3chgp4
  // #im-5e169cad
  const faSourceForText = ( sText, sPath, bExplicitTest = false ) => {
    const [ sMasked, asnComment ] = ftMaskForPath( sText, sPath );
    const vsLine = sText.split( "\n" );
    const aSource = {
      sPath,
      sText,
      bExplicitTest,
      sMasked,
      asnComment,
      vsLine,
      vsLineMasked: sMasked.split( "\n" ),
      vnLineStart: fvnLineStart( vsLine )
    };
    const aLanguage = faLanguageForPath( sPath, sText );
    const aHeader = aLanguage === null
      ? { nLineCode: 0, nLineDoc: 0 }
      : aLanguage.faHeader( aSource );
    return {
      ...aSource,
      aHeader,
      reCallWrapper: aLanguage === null ? null
        : aLanguage.freCallWrapper( aSource, aHeader )
    };
  };

  // @implements s-8tx2ob
  // #im-db37c0e7
  // @tested-by #ut-tp37e6
  const fbLineRunWhole = ( aSource, nLine ) => {
    const sLine = aSource.vsLine[ nLine ] || "";
    const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
    const nComment = Array.from( aSource.asnComment ).find(( nAt ) => (
      fnLineAt( aSource.vnLineStart, nAt ) === nLine
    ));
    const sDirective = nComment === undefined ? sLine
      : aLanguage !== null && typeof aLanguage.fsDirectiveLine === "function"
        ? aLanguage.fsDirectiveLine(
          sLine, nComment - aSource.vnLineStart[ nLine ]
        ) : sLine;
    return reRunLine.test( sDirective )
      && aSource.vsLineMasked[ nLine ].trim() === "";
  };

  // @implements s-bnkk62
  // @implements s-8tx2ob
  // #im-b0be9671
  // @tested-by #it-xjngq2
  // @tested-by #it-fifuae
  // @tested-by #it-vepkio
  // @tested-by #ut-6op1f9
  const faCallBelowRun = ( aSource, vaCall, nLine ) => {
    let nNext = nLine + 1;
    while( fbLineRunWhole( aSource, nNext )
      || ( faLanguageForPath( aSource.sPath, aSource.sText ) || {
        fbDirectiveGapLine: () => false
      }).fbDirectiveGapLine( aSource.vsLine[ nNext ] || "" )
    ){ nNext++;}
    return vaCall.find(( aCall ) => (
      aCall.nLine === nNext
      && aSource.sMasked.slice( aSource.vnLineStart[ nNext ], aCall.nStart )
        .trim() === ""
    )) || null;
  };

  const ftCommentAt = ( aSource, nComment ) => {
    const nLine = fnLineAt( aSource.vnLineStart, nComment );
    const sLine = aSource.vsLine[ nLine ];
    const nCol = nComment - aSource.vnLineStart[ nLine ];
    const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
    const sDirective = aLanguage !== null
      && typeof aLanguage.fsDirectiveLine === "function"
      ? aLanguage.fsDirectiveLine( sLine, nCol ) : sLine;
    return [ nLine, sLine, sDirective.slice( nCol + 2 ) ];
  };

  // @implements s-98jxk4
  // @implements s-5un01z
  // @tested-by #ut-7bdl6q
  // #im-32f66daf
  const faOwnerDirectiveForComment = ( aSource, nComment ) => {
    const [ nLine, sLine, sAfter ] = ftCommentAt( aSource, nComment );
    if( !reOwnerText.test( sAfter )){ return null;}
    const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
    const sDirective = aLanguage !== null
      && typeof aLanguage.fsDirectiveLine === "function"
      ? aLanguage.fsDirectiveLine(
        sLine, nComment - aSource.vnLineStart[ nLine ]
      ) : sLine;
    const vsGroup = sDirective.match( reOwnerLine );
    return {
      nLine, sLine,
      sPathOwner: vsGroup === null ? null : vsGroup[ 1 ]
    };
  };

  // @implements s-bnkk62
  // @implements s-8tx2ob
  // @implements s-5un01z
  // #im-e789b237
  // @tested-by #ut-dt6qjd
  // @tested-by #it-vepkio
  // @tested-by #it-xjngq2
  // @tested-by #it-fifuae
  const faOwnerForComment = ( aSource, vaCall, aHeader, nComment ) => {
    const aOwner = faOwnerDirectiveForComment( aSource, nComment );
    if( aOwner === null ){ return null;}
    const { nLine, sLine, sPathOwner } = aOwner;
    const bWhole = fbLineRunWhole( aSource, nLine );
    const aCall = !bWhole || nLine < aHeader.nLineCode
      ? null
      : faCallBelowRun( aSource, vaCall, nLine );
    const bFile = fbLineInHeader( aHeader, nLine );
    return {
      nLine: nLine + 1,
      sText: sLine.trim(),
      sPathOwner,
      sPlace: bFile ? "file" : aCall === null ? "misplaced" : "block",
      aCall
    };
  };

  const fsPartForLine = ( sLine ) => {
    const vsGroup = sLine.match( reLinkPart );
    return vsGroup === null ? null : vsGroup[ 3 ];
  };

  // @implements s-eawgvu
  // @implements s-lf00bp
  // @implements s-trdu1m
  // @implements s-7feec8
  // @implements s-0y4x9b
  // #im-a1b6f9ab
  // @tested-by #it-vewy0s
  // @tested-by #it-ivbhsh
  // @tested-by #it-33k9ag
  // @tested-by #it-ltnuu4
  // @tested-by #it-xjngq2
  // @tested-by #ut-mfvwhc
  // @tested-by #ut-7d3c9a
  // @tested-by #ut-pfui6m
  const faLinkForComment = ( aSource, nComment, aForm ) => {
    const [ nLine, sLine, sAfter ] = ftCommentAt( aSource, nComment );
    if( !aForm.reText.test( sAfter )){ return null;}
    const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
    const sDirective = aLanguage !== null
      && typeof aLanguage.fsDirectiveLine === "function"
      ? aLanguage.fsDirectiveLine(
        sLine, nComment - aSource.vnLineStart[ nLine ]
      ) : sLine;
    const vsWell = sDirective.match( aForm.reLine );
    const vsLoose = sAfter.match( aForm.reLoose );
    return {
      nLine: nLine + 1,
      sText: sLine.trim(),
      sId: vsLoose === null ? null : vsLoose[ 1 ],
      sHash: vsLoose === null ? "" : vsLoose[ 2 ],
      sPart: fsPartForLine( sDirective ),
      bWell: vsWell !== null,
      bGuard: aForm.bGuard
    };
  };

  const fvaLinkForForm = ( aSource, vnComment, aForm ) => vnComment
    .map(( nComment ) => faLinkForComment( aSource, nComment, aForm ))
    .filter( Boolean );

  // @implements s-y79rfg
  // @implements s-jn9ps5
  // @implements s-840lj0
  // @implements s-yq1da9
  // @implements s-0gndvz
  // #im-595d375f
  // @tested-by #ut-qp0yfk
  // @tested-by #ut-lidb5s
  const fvaTestIdentityMarker = ( aSource, aFile ) => {
    const vaMarker = [];
    const reMarker = new RegExp(
      "\\{#(?:ut|it|t)-(?:(?!\\*\\/|-->)[^}\\r\\n])*"
        + "(?:\\}|(?=\\s|\\*\\/|-->|$))",
      "gm"
    );
    const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
    const [ anLineComment, anBlockComment ] = aLanguage !== null
      && typeof aLanguage.ftComments === "function"
      ? aLanguage.ftComments({ sPath: aSource.sPath, sText: aSource.sText })
      : [ [], [] ];
    const anComment = anLineComment.concat( anBlockComment );
    for( const vsMatch of aSource.sText.matchAll( reMarker )){
      const nStart = vsMatch.index;
      const sText = vsMatch[ 0 ];
      const bClosed = sText.endsWith( "}" );
      const sBody = sText.slice( 2, bClosed ? -1 : undefined );
      const vsBody = /^([^\s]+)(?:\s+(.*))?$/.exec( sBody );
      const sId = vsBody?.[ 1 ] || sBody;
      const sAttrs = vsBody?.[ 2 ] || "";
      const vsLegacyKind = sAttrs === ""
        ? null : /^kind=(unit|integration)$/.exec( sAttrs );
      const bLegacy = sId.startsWith( "t-" );
      const sKind = sId.startsWith( "ut-" ) ? "unit"
        : sId.startsWith( "it-" ) ? "integration"
        : vsLegacyKind === null ? null : vsLegacyKind[ 1 ];
      const bAttrsWell = bLegacy
        ? sAttrs === "" || vsLegacyKind !== null
        : sAttrs === "";
      const sMasked = aSource.sMasked.slice( nStart, nStart + sText.length );
      if( sMasked.trim() !== ""
        || !fbCommentContainsOffset( aSource.sText, anComment, nStart )
      ){ continue;}
      const nLine = aSource.sText.slice( 0, nStart ).split( "\n" ).length;
      vaMarker.push({
        sId, sPath: fsPosix( aSource.sPath ), nLine, nStart, sText, sKind, bLegacy,
        bWell: bClosed && /^(?:ut|it|t)-[a-z0-9]{6}$/.test( sId )
          && bAttrsWell
      });
    }
    ( aFile.vaOverlayDirective || []).forEach(( aDirective ) => {
      const vsMatch = aDirective.sText.match(
        /^\s*\{#([^}\s]+)(?:\s+(.*?))?\}\s*$/
      );
      if( vsMatch === null ){ return;}
      const sId = vsMatch[ 1 ];
      const sAttrs = vsMatch[ 2 ] || "";
      const vsLegacyKind = sAttrs === ""
        ? null : /^kind=(unit|integration)$/.exec( sAttrs );
      const bLegacy = sId.startsWith( "t-" );
      const sKind = sId.startsWith( "ut-" ) ? "unit"
        : sId.startsWith( "it-" ) ? "integration"
        : vsLegacyKind === null ? null : vsLegacyKind[ 1 ];
      vaMarker.push({
        sId, sPath: fsPosix( aSource.sPath ), sKind, bLegacy,
        nLine: aDirective.nVirtualLine,
        nStart: -1, sText: vsMatch[ 0 ],
        bWell: /^(?:ut|it|t)-[a-z0-9]{6}$/.test( sId )
          && ( bLegacy ? sAttrs === "" || vsLegacyKind !== null
            : sAttrs === "" ),
        bSide: true
      });
    });
    return vaMarker;
  };

  // @implements s-92n8cv
  // @implements s-c2m7vx
  // @implements s-k5n8rw
  // @implements s-44d684
  // @tested-by #ut-3gf0yh
  // @tested-by #ut-8yxyvr
  // #im-2ebd66ba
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
  };

  // @implements s-sy7274
  // #im-e5851ca6
  // @tested-by #ut-14lmdf
  const fvaRefMisplacedForComment = ( aSource, nComment ) => {
    const [ nLine, sLine, sAfter ] = ftCommentAt( aSource, nComment );
    return vtKindMisplacedInTest
      .filter(([ , reText ]) => reText.test( sAfter ))
      .map(([ sKind, , reLoose ]) => {
        const vsLoose = sAfter.match( reLoose );
        return {
          sPath: fsPosix( aSource.sPath ),
          nLine: nLine + 1,
          sKind,
          sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
          sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
          bWell: false,
          sText: sLine.trim(),
          sReason: "misplaced",
          sId: null,
          bTest: true,
          sNameCall: null
        };
      });
  };

  return {
    faParseTest, fvaCallForSource, fbLineInHeader, faSourceForText, fbLineRunWhole,
    faCallBelowRun, ftCommentAt, faOwnerForComment, fsPartForLine,
    faLinkForComment, fvaLinkForForm, fvaRefMisplacedForComment,
    fvaTestIdentityMarker
  };
};

module.exports = { faTestSourceParser };
