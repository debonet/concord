"use strict";

const { fvaNamedFunctionForPath } = require( "../../module-4a54c738331d3656/scripts/languages" );

// @implements s-s906ft
// #im-928acfaa
// @tested-by #it-48xluy
// @tested-by #ut-o7qmcm
const faMarkdownNavigationGroups = ( aSource ) => {
  const vaLine = aSource.sText.split( "\n" );
  const vaGroup = [];
  let aFence = null;
  vaLine.forEach(( sLine, nIndex ) => {
    const aFoundFence = faNavigationFence( sLine );
    if( aFence !== null ){
      if( aFoundFence && aFoundFence.sMarker === aFence.sMarker
        && aFoundFence.nLength >= aFence.nLength
      ){ aFence = null;}
      return;
    }
    if( aFoundFence ){ aFence = aFoundFence; return;}
    const sHeading = sLine.trimStart();
    const aHeading = /^(#{1,6})[ \t]+/.exec( sHeading );
    const nLevel = aHeading?.[ 1 ].length || 0;
    if( nLevel === 0 ){ return;}
    const sName = sHeading.slice( nLevel ).trim()
      .replace( /\s+#+\s*$/, "" ).replace( /[`*_]/g, "" );
    while( vaGroup.length > 0
      && vaGroup[ vaGroup.length - 1 ].nLevel >= nLevel
    ){
      vaGroup[ vaGroup.length - 1 ].nEndLine = nIndex + 1;
      vaGroup.pop();
    }
    const aParent = vaGroup[ vaGroup.length - 1 ] || null;
    const aGroup = {
      sKey: `heading:${nIndex + 1}`, sType: "heading", sName,
      nLevel, nStartLine: nIndex + 1, nEndLine: vaLine.length + 1,
      sParentKey: aParent?.sKey || null, vaTag: []
    };
    aSource.vaNavigationGroup.push( aGroup );
    vaGroup.push( aGroup );
  });
};

// @implements s-q8m2v5
// #im-1976ccb8
// @tested-by #ut-72ibj3
const faFunctionNavigationGroups = ( aSource ) => {
  const vaFunction = fvaNamedFunctionForPath( aSource.sText, aSource.sPath );
  aSource.vaNavigationGroup = vaFunction.map(( aFunction, nIndex ) => {
    const aParent = vaFunction.filter(( aCandidate ) => (
      aCandidate.nStart < aFunction.nStart
      && aCandidate.nEnd >= aFunction.nEnd
      && ( aCandidate.nStart !== aFunction.nStart
        || aCandidate.nEnd !== aFunction.nEnd )
    )).sort(( aA, aB ) => ( aA.nEnd - aA.nStart )
      - ( aB.nEnd - aB.nStart ))[ 0 ];
    const nParentIndex = aParent ? vaFunction.indexOf( aParent ) : -1;
    return {
      sKey: `function:${aFunction.nStartLine}:${nIndex}`,
      sType: "function", sName: aFunction.sName,
      nStartLine: aFunction.nStartLine, nEndLine: aFunction.nEndLine,
      nStart: aFunction.nStart, nEnd: aFunction.nEnd,
      sParentKey: nParentIndex >= 0
        ? `function:${aParent.nStartLine}:${nParentIndex}` : null,
      vaTag: []
    };
  });
};

const faNavigationFence = ( sLine ) => {
  const sTrimmed = sLine.trimStart();
  const sMarker = sTrimmed[ 0 ];
  if( sMarker !== "`" && sMarker !== "~" ){ return null;}
  let nLength = 0;
  while( sTrimmed[ nLength ] === sMarker ){ nLength++;}
  return nLength < 3 ? null : { sMarker, nLength };
};

// @implements s-q8m2v5
// @implements s-s906ft
// @implements s-d5j9k3
// #im-fa4efed8
// @tested-by #it-48xluy
// @tested-by #it-irdg8w
// @tested-by #ut-1o1wcc
// @tested-by #ut-nav002
// @tested-by #ut-nav003
const fAssignNavigationTags = ( aSource, maNode ) => {
  if( !aSource.vaNavigationGroup?.length ){ return;}
  aSource.vaTag.forEach(( aTag ) => {
    if( /\.(?:md|markdown)$/i.test( aSource.sPath )){
      const nTagLine = aSource.sText.slice( 0, aTag.nStart ).split( "\n" ).length;
      const aContaining = aSource.vaNavigationGroup
        .filter(( aGroup ) => aGroup.nStartLine <= nTagLine
          && nTagLine < aGroup.nEndLine )
        .sort(( aA, aB ) => bDepth( aSource.vaNavigationGroup, aB )
          - bDepth( aSource.vaNavigationGroup, aA ))[ 0 ];
      if( aContaining ){
        aTag.sNavigationGroupKey = aContaining.sKey;
        aContaining.vaTag.push( aTag );
      }
      return;
    }
    let nStartLine = aTag.nSourceStartLine;
    let nEndLine = aTag.nSourceEndLine;
    if(( nStartLine === undefined || nEndLine === undefined ) && aTag.sNodeId ){
      const aNode = maNode.get( aTag.sNodeId );
      if( aNode?.nSnippetStart !== undefined ){
        nStartLine = aSource.sText.slice( 0, aNode.nSnippetStart )
          .split( "\n" ).length;
        nEndLine = aSource.sText.slice( 0, aNode.nSnippetEnd )
          .split( "\n" ).length;
      }
    }
    if( nStartLine === undefined || nEndLine === undefined || aTag.bFileWide ){
      const nTagLine = aSource.sText.slice( 0, aTag.nStart ).split( "\n" ).length;
      const aContaining = aSource.vaNavigationGroup
        .filter(( aGroup ) => aGroup.sType === "heading"
          && aGroup.nStartLine <= nTagLine && nTagLine < aGroup.nEndLine )
        .sort(( aA, aB ) => bDepth( aSource.vaNavigationGroup, aB )
          - bDepth( aSource.vaNavigationGroup, aA ))[ 0 ];
      if( aContaining ){
        aTag.sNavigationGroupKey = aContaining.sKey;
        aContaining.vaTag.push( aTag );
      }
      return;
    }
    const vaOverlap = aSource.vaNavigationGroup.filter(( aGroup ) => (
      aGroup.sType === "function"
      && aGroup.nStartLine < nEndLine && aGroup.nEndLine >= nStartLine
    )).sort(( aA, aB ) => ( aA.nEnd - aA.nStart ) - ( aB.nEnd - aB.nStart ));
    const aInnermost = vaOverlap[ 0 ];
    if( aInnermost ){
      aTag.sNavigationGroupKey = aInnermost.sKey;
      aInnermost.vaTag.push( aTag );
    }
  });
};

const bDepth = ( vaGroup, aGroup ) => {
  let nDepth = 0, sParent = aGroup.sParentKey;
  while( sParent ){
    nDepth++;
    sParent = vaGroup.find(( aEntry ) => aEntry.sKey === sParent )?.sParentKey;
  }
  return nDepth;
};

module.exports = {
  faFunctionNavigationGroups, faMarkdownNavigationGroups, fAssignNavigationTags
};
