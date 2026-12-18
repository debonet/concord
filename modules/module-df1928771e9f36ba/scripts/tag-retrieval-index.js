"use strict";

const { faSourceRegion } = require( "./source-region-resolution.js" );

const fnLastLine = ( sText, nLine ) => nLine
  + Math.max( 0, sText.replace( /\r/g, "" ).trimEnd().split( "\n" ).length - 1 );

const fnLineStart = ( sText, nLine ) => {
  let nOffset = 0;
  for( let n = 1; n < nLine; n++ ){
    const nBreak = sText.indexOf( "\n", nOffset );
    if( nBreak < 0 ){ return sText.length;}
    nOffset = nBreak + 1;
  }
  return nOffset;
};

const faEntry = ( sId, sPath, nLine, nEndLine, sText, aSpan = {}) => ({
  sId, sPath, nLine, nEndLine, sText, ...aSpan
});

const fsImplementationDetail = ( sText ) => sText.split( "\n" )
  .filter(( sLine ) => !/^\s*(?:(?:\/\/|#|--)\s*|\/\*\s*|<!--\s*)?(?:@(?:spec|implements|tested-by|checks|proves|guards|follows|test-implements)\b|#im-)/.test( sLine ))
  .join( "\n" ).trim();

const faParsedRegionNodes = ( aModel ) => {
  const vaNode = [];
  const vsImplementationSpan = new Set();
  ( aModel.aLines?.vaImplements || []).filter(( aRef ) => (
    aRef.sReason === null
  )).forEach(( aRef ) => {
    const sPath = aRef.sPathCode || aRef.sPath;
    const aFile = aModel.vaCode?.find(( aEntry ) => aEntry.sPath === sPath)
      || aModel.aFiles?.faFile?.( sPath );
    if( aFile === undefined ){ return;}
    const bFileWide = aRef.bFileWide === true;
    const aRange = faSourceRegion( aFile, aRef );
    const nEndLine = aRange.nStartLine
      + Math.max( 0, aRange.sText.split( "\n" ).length - 1 );
    const nEndOffset = fnLineStart( aFile.sText,
      aRange.nStartLine + aRange.sText.split( "\n" ).length );
    const sId = typeof aRef.sImplementationId === "string"
      ? "im-" + aRef.sImplementationId : null;
    if( sId === null ){ return;}
    const sSpanKey = JSON.stringify([
      sId, sPath, aRange.nStartLine, aRange.nEndLine
    ]);
    if( vsImplementationSpan.has( sSpanKey )){ return;}
    vsImplementationSpan.add( sSpanKey );
    vaNode.push({
      sType: "impl", sKey: "#" + sId, sPath,
      nLine: bFileWide ? null : aRange.nStartLine,
      nEndLine: bFileWide ? null : nEndLine,
      sText: fsImplementationDetail( aRange.sText ),
      nSnippetStart: bFileWide ? 0
        : fnLineStart( aFile.sText, aRange.nStartLine ),
      nSnippetEnd: bFileWide ? aFile.sText.length : nEndOffset
    });
  });
  ( aModel.vaTestParsed || []).forEach(( aTest ) => {
    ( aTest.vaCall || []).forEach(( aCall ) => {
      if( typeof aCall.sUnitId !== "string"
        || !Number.isInteger( aCall.nStart ) || !Number.isInteger( aCall.nEnd )
      ){
        return;
      }
      const aIdentity = ( aTest.vaTestIdentity || []).find(( aEntry ) => (
        aEntry.sId === aCall.sUnitId
      ));
      const nIdentityStart = aIdentity?.nStart;
      const bSide = aIdentity?.bSide === true
        || nIdentityStart === undefined || nIdentityStart < 0;
      const nStart = bSide ? aCall.nStart : fnLineStart(
        aTest.sText,
        fnLastLine( aTest.sText.slice( 0, nIdentityStart ), 1 )
      );
      const sText = aTest.sText.slice( nStart, aCall.nEnd );
      vaNode.push({
        sType: "tu", sKey: aCall.sUnitId, sPath: aTest.sPath,
        nLine: aCall.nFirstLine,
        nEndLine: aCall.nLastLine,
        sText: aCall.sBody,
        nSnippetStart: aCall.nStart, nSnippetEnd: aCall.nEnd
      });
    });
  });
  return vaNode;
};

const faMarkerEndOffsets = ( aModel, vaMarker ) => {
  const maByPath = new Map();
  vaMarker.filter(( aMarker ) => Number.isInteger( aMarker.nOffset )
    && typeof aMarker.sToken === "string" ).forEach(( aMarker ) => {
    const va = maByPath.get( aMarker.sPath ) || [];
    va.push( aMarker );
    maByPath.set( aMarker.sPath, va );
  });
  const maEnd = new Map();
  for( const [ sPath, va ] of maByPath ){
    va.sort(( aA, aB ) => aA.nOffset - aB.nOffset );
    const aFile = aModel.vaSpecParsed?.find(( aSpec ) => (
      aSpec.sPath === sPath
    )) || aModel.vaCode?.find(( aCode ) => aCode.sPath === sPath)
      || aModel.aFiles?.faFile?.( sPath );
    va.forEach(( aMarker, n ) => {
      maEnd.set( aMarker, va[ n + 1 ]?.nOffset ?? aFile?.sText.length );
    });
  }
  return maEnd;
};

// @implements s-20r89c
// @implements s-hp8jms
// @implements s-5d9c8a
// @tested-by #ut-v4k8q2
// @tested-by #it-ndz32w
// @tested-by #ut-s53rgv
// @tested-by #ut-rw5p2z
// #im-ba18a057
const faIndex = ( aProject, aIdentity, fTree ) => {
  const aModel = aProject.aModel;
  const vaEntry = [];
  const vaMarker = ( aModel.vaMarker || []).filter(( aMarker ) => (
    typeof aMarker.sId === "string" && !aMarker.bMalformed
  ));
  const maMarkerEnd = faMarkerEndOffsets( aModel, vaMarker );
  vaMarker.forEach(( aMarker ) => {
    const sText = aMarker.sTextRaw || "";
    const aFile = aModel.vaSpecParsed?.find(( aSpec ) => (
      aSpec.sPath === aMarker.sPath
    )) || aModel.vaCode?.find(( aCode ) => aCode.sPath === aMarker.sPath)
      || aModel.aFiles?.faFile?.( aMarker.sPath );
    const sSource = aFile?.sText || "";
    const bSpanKnown = Number.isInteger( aMarker.nOffset )
      && typeof aMarker.sToken === "string";
    vaEntry.push( faEntry(
      "#" + aMarker.sId, aMarker.sPath, aMarker.nLine,
      fnLastLine( sText, aMarker.nLine ), sText, {
        sArtifactKind: "marker",
        sMarkerType: aMarker.sType,
        nStartOffset: bSpanKnown ? aMarker.nOffset : undefined,
        nEndOffset: bSpanKnown
          ? maMarkerEnd.get( aMarker )
            ?? aMarker.nOffset + aMarker.sToken.length + sText.length
          : undefined,
        bSide: false,
        sHash: aMarker.sHash
      }
    ));
  });
  const vaRegionNode = typeof fTree === "function"
    ? fTree( aModel ).vaNode || [] : faParsedRegionNodes( aModel );
  vaRegionNode
    .filter(( aNode ) => [ "impl", "tu" ].includes( aNode.sType ))
    .forEach(( aNode ) => {
      const sId = aNode.sType === "impl"
        ? aNode.sKey : "#" + aNode.sKey;
      const nLine = aNode.nLine || 1;
      const sText = aNode.sText || "";
      const aSource = aModel.vaCode?.find(( aFile ) => (
        aFile.sPath === aNode.sPath
      )) || aModel.vaTestParsed?.find(( aFile ) => (
        aFile.sPath === aNode.sPath
      ));
      const sSource = aSource?.sText || "";
      let aSpan = {
        sArtifactKind: aNode.sType === "impl" ? "implementation" : "test",
        nStartOffset: aNode.nSnippetStart,
        nEndOffset: aNode.nSnippetEnd,
        bSide: false
      };
      if( aNode.sType === "impl" ){
        const sImplementationId = aNode.sKey.replace( /^#im-/, "" );
        const vaGroupRef = ( aModel.vaCodeRef || []).filter(( aRef ) => (
          aRef.sImplementationId === sImplementationId
          && ( aRef.sPathCode || aRef.sPath ) === aNode.sPath
        ));
        const bSide = vaGroupRef.some(( aRef ) => (
          aRef.bSide || aRef.sPath?.endsWith( ".concord" )
        ));
        const nGroupLine = vaGroupRef.length === 0 ? null
          : Math.min( ...vaGroupRef.map(( aRef ) => aRef.nLine ));
        aSpan = {
          ...aSpan,
          nStartOffset: aNode.nLine === null ? 0
            : nGroupLine === null ? aNode.nSnippetStart
              : fnLineStart( sSource, nGroupLine ),
          nEndOffset: aNode.nLine === null ? sSource.length
            : aNode.nSnippetEnd,
          bFileWide: aNode.nLine === null,
          bSide
        };
      } else {
        const aTest = aModel.vaTestParsed?.find(( aEntry ) => (
          aEntry.sPath === aNode.sPath
          && aEntry.vaCall?.some(( aCall ) => aCall.sUnitId === aNode.sKey)
        ));
        const aCall = aTest?.vaCall?.find(( aEntry ) => (
          aEntry.sUnitId === aNode.sKey
        ));
        const aIdentity = aTest?.vaTestIdentity?.find(( aEntry ) => (
          aEntry.sId === aNode.sKey
        ));
        const nIdentityStart = aIdentity?.nStart;
        const bSide = aIdentity?.bSide === true
          || nIdentityStart === undefined || nIdentityStart < 0;
        aSpan = {
          ...aSpan,
          nStartOffset: bSide ? aCall?.nStart
            : fnLineStart( sSource, fnLastLine(
              sSource.slice( 0, nIdentityStart ), 1
            )),
          nEndOffset: aCall?.nEnd,
          bSide
        };
      }
      vaEntry.push( faEntry(
        sId, aNode.sPath, nLine,
        aNode.nEndLine || fnLastLine( sText, nLine ), sText, aSpan
      ));
    });
  const maId = new Map();
  vaEntry.forEach(( aEntry ) => {
    const va = maId.get( aEntry.sId ) || [];
    va.push( aEntry );
    maId.set( aEntry.sId, va );
  });
  return {
    ...aIdentity, sRoot: aProject.reader.sDirRoot,
    vaById: Array.from( maId, ([ sId, va ]) => [
      sId, va.sort(( aA, aB ) => (
        aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
      ))
    ])
  };
};

const faEntries = ( aIndex ) => ( aIndex?.vaById || []).flatMap(( aPair ) => aPair[ 1 ]);

const faGroupEntries = ( vaEntry ) => {
  const maId = new Map();
  vaEntry.forEach(( aEntry ) => {
    const va = maId.get( aEntry.sId ) || [];
    va.push( aEntry );
    maId.set( aEntry.sId, va );
  });
  return Array.from( maId, ([ sId, va ]) => [
    sId, va.sort(( aA, aB ) => (
      aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
    ))
  ]);
};

const fbInputSame = ( aA, aB ) => aA !== undefined && aB !== undefined
  && aA.sSize === aB.sSize && aA.sMtimeNs === aB.sMtimeNs
  && aA.sSidecarPath === aB.sSidecarPath
  && aA.sSidecarSize === aB.sSidecarSize
  && aA.sSidecarMtimeNs === aB.sSidecarMtimeNs;

const fbSameStat = ( aA, aB ) => aA !== null && aB !== null
  && ( aA.sStatPath || aA.sPath ) === aB.sPath && aA.sSize === aB.sSize
  && aA.sMtimeNs === aB.sMtimeNs && aA.bDirectory === aB.bDirectory;

const faMergeChangedFiles = ( aOld, aFresh ) => {
  if( aOld?.nIndexVersion !== aFresh.nIndexVersion || aOld.sRoot !== aFresh.sRoot ){
    return aFresh;
  }
  const maOldFile = new Map( aOld.vaFile.map(( aFile ) => [ aFile.sPath, aFile ]));
  const maNewFile = new Map( aFresh.vaFile.map(( aFile ) => [ aFile.sPath, aFile ]));
  const fbGlobal = !fbSameStat( aOld.aSettings, aFresh.aSettings )
    || aOld.sParserFingerprint !== aFresh.sParserFingerprint
    || JSON.stringify( aOld.vaParser ) !== JSON.stringify( aFresh.vaParser )
    || JSON.stringify( aOld.vaDirs ) !== JSON.stringify( aFresh.vaDirs );
  const asChanged = new Set();
  maNewFile.forEach(( aFile, sPath ) => {
    if( !fbInputSame( maOldFile.get( sPath ), aFile )){ asChanged.add( sPath );}
  });
  const asRemoved = new Set(
    Array.from( maOldFile.keys()).filter(( sPath ) => !maNewFile.has( sPath ))
  );
  const vaKeep = fbGlobal ? [] : faEntries( aOld ).filter(( aEntry ) => (
    !asChanged.has( aEntry.sPath ) && !asRemoved.has( aEntry.sPath )
  ));
  const vaFresh = faEntries( aFresh ).filter(( aEntry ) => (
    fbGlobal || asChanged.has( aEntry.sPath ) || !maOldFile.has( aEntry.sPath )
  ));
  return { ...aFresh, vaById: faGroupEntries( vaKeep.concat( vaFresh )) };
};

module.exports = { faIndex, faMergeChangedFiles, fbSameStat, faParsedRegionNodes };
