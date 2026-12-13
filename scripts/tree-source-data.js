"use strict";

// @implements s-3xlcr2
// #im-57e8dadb
// @tested-by #ut-fovfwv
const fnLineStartOffset = ( sText, nOffset ) => (
  sText.lastIndexOf( "\n", nOffset - 1 ) + 1
);
const fsSnippetWithoutTags = ( sText, vaTag, nStart, nEnd ) => {
  let sResult = "";
  let nAt = nStart;
  vaTag.filter(( aTag ) => !aTag.bVirtual && aTag.nStart >= nStart
    && aTag.nEnd <= nEnd )
    .sort(( aA, aB ) => aA.nStart - aB.nStart)
    .forEach(( aTag ) => {
      sResult += sText.slice( nAt, aTag.nStart );
      nAt = Math.max( nAt, aTag.nEnd );
    });
  return ( sResult + sText.slice( nAt, nEnd )).trim();
};
const fnLineOffset = ( sText, nLine ) => {
  const vsLine = sText.split( "\n" );
  return vsLine.slice( 0, nLine - 1 ).reduce(( n, sLine ) => n + sLine.length + 1, 0 );
};
const fbDirectiveLine = ( sLine ) => (
  /^\s*(?:(?:\/\/|#|--)\s*|\/\*\s*|<!--\s*)(?:@(?:spec|implements|tested-by|checks|proves|guards|follows|test-implements)\b|#im-)/.test( sLine )
);
const fbConcordDirectiveLine = ( sLine ) => (
  /^\s*(?:(?:\/\/|#|--)\s*|\/\*\s*|<!--\s*)?(?:@(?:spec|implements|tested-by|checks|proves|guards|follows|test-implements)\b|#im-)/.test( sLine )
);
const faOwnedRegionSnippet = ( aSource, aOwner ) => {
  const nRegionStart = Number.isInteger( aOwner.nLine )
    ? fnLineOffset( aSource.sText, aOwner.nLine ) : 0;
  const nRegionEnd = Number.isInteger( aOwner.nEndLine )
    ? fnLineOffset( aSource.sText, aOwner.nEndLine + 1 )
    : aSource.sText.length;
  let nAt = nRegionStart;
  const vaLine = aSource.sText.slice( nRegionStart, nRegionEnd )
    .split( "\n" ).flatMap(( sLine ) => {
      const aLine = { sText: sLine.replace( /\r$/, "" ), nStart: nAt };
      nAt += sLine.length + 1;
      return fbDirectiveLine( sLine ) ? [] : [ aLine ];
    });
  while( vaLine[ 0 ]?.sText.trim() === "" ){ vaLine.shift();}
  while( vaLine[ vaLine.length - 1 ]?.sText.trim() === "" ){ vaLine.pop();}
  const sText = vaLine.map(( aLine ) => aLine.sText ).join( "\n" ).trim();
  const nStart = vaLine[ 0 ]?.nStart ?? nRegionStart;
  const aLastLine = vaLine[ vaLine.length - 1 ];
  const nEnd = aLastLine === undefined ? nRegionEnd
    : aLastLine.nStart + aLastLine.sText.trimEnd().length;
  return { nStart, nEnd, sText };
};
const faSnippetForGroup = ( aSource, vaTag, nDefaultStart, nDefaultEnd, maNode ) => {
  const aOwner = vaTag.map(( aTag ) => aTag.sNodeId === null
    ? null : maNode.get( aTag.sNodeId ))
    .find(( aNode ) => aNode !== null && aNode !== undefined);
  if( aOwner && aOwner.sType === "impl"
    && !aSource.sPathSidecar
  ){
    return faOwnedRegionSnippet( aSource, aOwner );
  }
  return {
    nStart: nDefaultStart,
    nEnd: nDefaultEnd,
    sText: fsSnippetWithoutTags(
      aSource.sText, vaTag, nDefaultStart, nDefaultEnd
    )
  };
};

// @implements s-hux5ev
// #im-e04967f8
// @tested-by #it-0e7gjp
// @tested-by #ut-uvy7k1
const faSourceRegion = ( aFile, aRef ) => {
  const nStart = aRef.nSourceStartLine || 1;
  const nEnd = aRef.nSourceEndLine || nStart + 1;
  if( aFile.bSide ){
    const vsTarget = ( aFile.sTextTarget || "" ).split( "\n" );
    if( aRef.bSourceTargetRange ){
      return {
        nStartLine: nStart,
        sText: vsTarget.slice( nStart - 1, nEnd - 1 ).join( "\n" )
      };
    }
    const vaLine = ( aFile.vnLineMap || [] )
      .slice( nStart - 1, nEnd - 1 )
      .filter(( nLine ) => nLine !== null )
      .map(( nLine ) => ({ nLine, sText: vsTarget[ nLine - 1 ] || "" }));
    if( vaLine.length === 0 ){ return { nStartLine: nStart, sText: "" };}
    return {
      nStartLine: vaLine[ 0 ].nLine,
      sText: vaLine.map(( aLine ) => aLine.sText).join( "\n" )
    };
  }
  const vsSource = aFile.sText.split( "\n" );
  return {
    nStartLine: nStart,
    sText: vsSource.slice( nStart - 1, nEnd - 1 ).join( "\n" )
  };
};

// @implements s-4278l4
// @implements s-5siv85
// @implements s-4rpb0q
// #im-614900e6
// @tested-by #it-2yyvm5
// @tested-by #ut-7sqtlg
// @tested-by #ut-kcqes5
const faTreeSources = ( aModel, fxNodeId = null ) => {
  const fsId = fxNodeId || (( sType, sKey ) => sType + ":" + sKey );
  const maSource = new Map();
  const fAddDirectiveTag = ( aSource, aRef, sNodeId = null ) => {
    if( !aSource || !Number.isInteger( aRef.nLine ) || !aRef.sText ){ return;}
    const sToken = aRef.sText.match(
      /@(?:spec|implements|tested-by|checks|proves|guards|follows|test-implements)\s+[^\s]+/
    )?.[ 0 ];
    if( !sToken ){ return;}
    const nLineStart = fnLineOffset( aSource.sText, aRef.nLine );
    const nStart = aSource.sText.indexOf( sToken, nLineStart );
    if( nStart < nLineStart ){ return;}
    const aExisting = aSource.vaTag.find(( aTag ) => aTag.nStart === nStart );
    if( aExisting ){
      if( aRef.sGroupKey ){ aExisting.sGroupKey = aRef.sGroupKey;}
      aExisting.nSourceStartLine = aRef.nSourceStartLine;
      aExisting.nSourceEndLine = aRef.nSourceEndLine;
      aExisting.bFileWide = aRef.bFileWide === true;
      return;
    }
    aSource.vaTag.push({
      sToken, nStart, nEnd: nStart + sToken.length,
      sGroupKey: aRef.sGroupKey || ( aRef.nSourceStartLine === undefined
        ? `directive:${aRef.nLine}`
        : `directive:${aRef.nSourceStartLine}:${aRef.nSourceEndLine}` ),
      nSourceStartLine: aRef.nSourceStartLine,
      nSourceEndLine: aRef.nSourceEndLine,
      bFileWide: aRef.bFileWide === true,
      sNodeId
    });
  };
  const fAddFile = ( sPath, sText, sPathSidecar = null ) => {
    if( typeof sPath !== "string" || typeof sText !== "string" ){ return null;}
    if( !maSource.has( sPath )){
      maSource.set( sPath, { sPath, sText, sPathSidecar, vaTag: [] });
    }
    return maSource.get( sPath );
  };
  const fFindSource = ( sPath ) => maSource.get( sPath )
    || Array.from( maSource.values()).find(( aSource ) => (
      aSource.sPathSidecar === sPath
    ));
  ( aModel.vaSpecParsed || []).forEach(( aSpec ) => {
    const aSource = fAddFile( aSpec.sPath, aSpec.sText );
    ( aSpec.vaMarker || []).forEach(( aMarker ) => {
      if( !Number.isInteger( aMarker.nOffset ) || !aMarker.sToken ){ return;}
      const nStart = aMarker.nOffset;
      const nEnd = nStart + aMarker.sToken.length;
      aSource.vaTag.push({
        sToken: aMarker.sToken, nStart, nEnd,
        sGroupKey: `spec:${aMarker.nBlock}:${aMarker.nLine}`,
        sNodeId: [ "m", "s", "i", "g" ].includes( aMarker.sType )
          && aMarker.sId ? fsId( aMarker.sType, aMarker.sId ) : null
      });
    });
  });
  ( aModel.vaCode || []).forEach(( aFile ) => {
    const aSource = fAddFile( aFile.sPath, aFile.sText, aFile.sPathSidecar );
    if( aSource ){ aSource.bCode = true;}
  });
  ( aModel.vaTestParsed || []).forEach(( aFile ) => fAddFile( aFile.sPath, aFile.sText ));
  ( aModel.vaTestParsed || []).forEach(( aFile ) => {
    const aSource = maSource.get( aFile.sPath );
    if( !aSource ){ return;}
    ( aFile.vaCall || []).filter(( aCall ) => aCall.sKind === "test"
      && typeof aCall.sUnitId === "string")
      .forEach(( aCall ) => {
        const sToken = "#" + aCall.sUnitId;
        const nStart = aSource.sText.indexOf( sToken );
        if( nStart < 0 ){ return;}
        aSource.vaTag.push({
          sToken, nStart, nEnd: nStart + sToken.length,
          sGroupKey: "test-unit-marker:" + aCall.sUnitId,
          sNodeId: fsId( "tu", aCall.sUnitId )
        });
      });
  });
  ( aModel.vaTestParsed || []).forEach(( aFile ) => {
    const aSource = fFindSource( aFile.sPath );
    ( aFile.vaOwner || []).concat(
      aFile.vaLink || [], aFile.vaGuard || [], aFile.vaImplements || []
    ).forEach(( aRef ) => fAddDirectiveTag( aSource, aRef ));
  });
  [ "vaImplements", "vaTestedBy", "vaChecks", "vaFollows" ].forEach(( sKey ) => {
    ( aModel.aLines?.[ sKey ] || []).forEach(( aRef ) => (
      fAddDirectiveTag( fFindSource( aRef.sPathCode || aRef.sPath ), aRef )
    ));
  });
  ( aModel.vaCode || []).filter(( aFile ) => aFile.bSide).forEach(( aFile ) => {
    const aSource = maSource.get( aFile.sPath );
    const sGroupKey = aSource?.vaTag[ 0 ]?.sGroupKey || "sidecar";
    ( aFile.vaOverlayDirective || []).forEach(( aDirective ) => fAddDirectiveTag(
      aSource,
      {
        nLine: aDirective.nVirtualLine,
        sText: aDirective.sText,
        sGroupKey
      }
    ));
  });
  ( aModel.aLines?.vaImplementationGroup || []).forEach(( aGroup ) => {
    if( aGroup.sId === null || aGroup.aMarker === null ){ return; }
    const aSource = maSource.get( aGroup.sPath );
    if( !aSource ){ return; }
    const sToken = "#im-" + aGroup.sId;
    const nLineStart = fnLineOffset( aSource.sText, aGroup.aMarker.nLine );
    const nStart = aSource.sText.indexOf( sToken, nLineStart );
    if( nStart < nLineStart ){ return; }
    aSource.vaTag.push({
      sToken, nStart, nEnd: nStart + sToken.length,
      sGroupKey: "synthetic-tag:impl:" + aGroup.sId,
      sNodeId: fsId( "impl", "#im-" + aGroup.sId )
    });
  });
  return maSource;
};

// @implements s-3xlcr2
// #im-af91b127
// @tested-by #ut-87igkv
const fApplyTaggedSnippets = ( maSource, maNode ) => {
  maSource.forEach(( aSource ) => {
    aSource.vaTag.filter(( aTag ) => aTag.bVirtual).forEach(( aTag ) => {
      const aNode = aTag.sNodeId === null ? null : maNode.get( aTag.sNodeId );
      if( aNode !== null && aNode !== undefined ){
        aNode.sText = aSource.sText.slice(
          aTag.nSnippetStart, aTag.nSnippetEnd
        ).trim();
      }
    });
    const vaSourceTag = aSource.vaTag.filter(( aTag ) => !aTag.bVirtual)
      .sort(( aA, aB ) => aA.nStart - aB.nStart );
    const vaGroup = [];
    vaSourceTag.forEach(( aTag ) => {
      let aGroup = vaGroup[ vaGroup.length - 1 ];
      if( aGroup === undefined || aGroup.sKey !== aTag.sGroupKey ){
        aGroup = { sKey: aTag.sGroupKey, vaTag: [] };
        vaGroup.push( aGroup );
      }
      aGroup.vaTag.push( aTag );
    });
    vaGroup.forEach(( aGroup, nGroup ) => {
      const aFirstTag = aGroup.vaTag[ 0 ];
      const nStart = fnLineStartOffset( aSource.sText, aFirstTag.nStart );
      const nNextStart = vaGroup[ nGroup + 1 ]?.vaTag[ 0 ].nStart;
      const nEnd = nNextStart === undefined
        ? aSource.sText.length
        : fnLineStartOffset( aSource.sText, nNextStart );
      const aSnippet = faSnippetForGroup(
        aSource, aGroup.vaTag, nStart, nEnd, maNode
      );
      aGroup.vaTag.forEach(( aTag ) => {
        aTag.nSnippetStart = aSnippet.nStart;
        aTag.nSnippetEnd = aSnippet.nEnd;
        aTag.sSnippetText = aSnippet.sText;
        const aNode = aTag.sNodeId === null ? null : maNode.get( aTag.sNodeId );
        if( aNode === null || aNode === undefined ){ return;}
        aNode.sText = aSnippet.sText;
        aNode.sSourcePath = aSource.sPath;
        aNode.nSnippetStart = aSnippet.nStart;
        aNode.nSnippetEnd = aSnippet.nEnd;
      });
    });
  });
};

// @implements s-3xlcr2
// #im-bde73436
// @tested-by #ut-0jbrv1
const faSourceOutput = ( maSource, maNode, maFileKind ) => (
  Array.from( maSource.values()).map(( aSource ) => {
    const vaTag = aSource.vaTag.slice().sort(( aA, aB ) => (
      aA.nStart !== aB.nStart ? aA.nStart - aB.nStart
        : aA.bPseudo ? -1 : aB.bPseudo ? 1 : 0
    ));
    const vaSnippetTag = vaTag.filter(( aTag ) => !aTag.bPseudo);
    let nGroupStart = 0;
    while( nGroupStart < vaSnippetTag.length ){
      let nGroupEnd = nGroupStart + 1;
      while( nGroupEnd < vaSnippetTag.length
        && vaSnippetTag[ nGroupEnd ].sGroupKey
          === vaSnippetTag[ nGroupStart ].sGroupKey
      ){
        nGroupEnd++;
      }
      const nSnippetStart = fnLineStartOffset(
        aSource.sText, vaSnippetTag[ nGroupStart ].nStart
      );
      const nNextStart = vaSnippetTag[ nGroupEnd ]?.nStart;
      const nSnippetEnd = nNextStart === undefined
        ? aSource.sText.length
        : fnLineStartOffset( aSource.sText, nNextStart );
      const aSnippet = faSnippetForGroup(
        aSource, vaSnippetTag.slice( nGroupStart, nGroupEnd ),
        nSnippetStart, nSnippetEnd, maNode
      );
      for( let n = nGroupStart; n < nGroupEnd; n++ ){
        const sTagSnippetText = vaSnippetTag[ n ].bVirtual
          ? aSource.sText.slice(
            vaSnippetTag[ n ].nSnippetStart,
            vaSnippetTag[ n ].nSnippetEnd
          ).trim()
          : aSnippet.sText;
        vaSnippetTag[ n ].nSnippetStart = aSnippet.nStart;
        vaSnippetTag[ n ].nSnippetEnd = aSnippet.nEnd;
        vaSnippetTag[ n ].sSnippetText = sTagSnippetText;
      }
      nGroupStart = nGroupEnd;
    }
    return {
      ...aSource,
      vaKind: Array.from( maFileKind.get( aSource.sPath ) || []),
      vaTag, vaNavigationGroup: aSource.vaNavigationGroup
    };
  })
);

module.exports = {
  fnLineOffset, fbConcordDirectiveLine, faSnippetForGroup, faSourceRegion,
  faTreeSources, fApplyTaggedSnippets, faSourceOutput
};
