"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { faContextModel } = require( "./spec-map.js" );
const { fvaNamedFunctionForPath } = require( "./languages" );

const sUsage = "usage: concord tree [--output <path>]\n";
const asType = new Set([ "m", "s", "i", "g", "proof", "impl", "tu", "t", "c" ]);

// @implements s-ru39z3@5f5c95c
// @implements s-e4hinp@ceaad25
// @tested-by #t-u95llp
// @tested-by #t-hun7yr
// @tested-by #t-q1b8u0
// @tested-by #t-xmdpl9
const faArgs = ( vsArg ) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    return { bHelp: true };
  }
  if( vsArg.length === 0 ){
    return { sOutput: "tmp/concord-tree.html" };
  }
  if( vsArg.length === 2 && vsArg[ 0 ] === "--output"
    && vsArg[ 1 ].trim() !== ""
  ){
    return { sOutput: vsArg[ 1 ] };
  }
  return null;
};

const fsNodeId = ( sType, sKey ) => sType + ":" + sKey;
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
  /^\s*(?:(?:\/\/|#|--)\s*|\/\*\s*|<!--\s*)@(?:spec|implements|tested-by|checks|proves|guards|follows|test-implements)\b/.test( sLine )
);
const fbConcordDirectiveLine = ( sLine ) => (
  /^\s*(?:(?:\/\/|#|--)\s*|\/\*\s*|<!--\s*)?@(?:spec|implements|tested-by|checks|proves|guards|follows|test-implements)\b/.test( sLine )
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
  if( aOwner && [ "impl", "proof" ].includes( aOwner.sType )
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
// @implements s-hux5ev@ce910fd
// @tested-by #t-0e7gjp
// @tested-by #t-ydf76t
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

const faTreeSources = ( aModel ) => {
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
          && aMarker.sId ? fsNodeId( aMarker.sType, aMarker.sId ) : null
      });
    });
  });
  ( aModel.vaCode || []).forEach(( aFile ) => {
    const aSource = fAddFile( aFile.sPath, aFile.sText, aFile.sPathSidecar );
    if( aSource ){ aSource.bCode = true;}
  });
  ( aModel.vaTestParsed || []).forEach(( aFile ) => fAddFile( aFile.sPath, aFile.sText ));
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
  // @implements s-hux5ev@ce910fd
// @tested-by #t-ydf76t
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
  return maSource;
};

// @implements s-3xlcr2@b007491
// @implements s-fnp72m@24bf7f0
// @tested-by #t-87igkv
// @tested-by #t-ohe6qc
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

// @implements s-s906ft@3ce402b
// @tested-by #t-48xluy
const faNavigationGroups = ( aSource ) => {
  if( /\.(?:md|markdown)$/i.test( aSource.sPath )){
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
    return;
  }
  if( !aSource.bCode ){ return;}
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

// @implements s-o5uz5a@9fe1c5c
// @implements s-s906ft@3ce402b
// @tested-by #t-48xluy
// @tested-by #t-irdg8w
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

// @implements s-558tp9@19ec323
// @tested-by #t-ybn0le
const fsNodeLabel = ( aNode ) => {
  if( [ "impl", "proof" ].includes( aNode.sType ) ){ return aNode.sKey;}
  if( aNode.sType === "tu" ){ return "#" + aNode.sKey;}
  if( [ "m", "s", "g", "i" ].includes( aNode.sType ) ){
    return "#" + aNode.sKey.replace( /^#/, "" );
  }
  if( ![ "c", "t" ].includes( aNode.sType )
    || !/:L\d+-L\d+$/.test( aNode.sKey )
  ){
    return aNode.sKey;
  }
  const sFirstLine = aNode.sText.split( /\r?\n/ )
    .map(( sLine ) => sLine.trim())
    .find(( sLine ) => sLine !== "" );
  if( sFirstLine === undefined ){ return aNode.sKey;}
  return sFirstLine.length <= 88 ? sFirstLine : sFirstLine.slice( 0, 85 ) + "…";
};

// @implements s-af3db1@c961e94
// @tested-by #t-6r4slb
const fsSyntheticKey = ( sType, sPath, nStart, nEnd, bWholeFile = false ) => {
  const sRange = bWholeFile
    ? "whole-file"
    : `L${nStart}-L${nEnd}`;
  const sHash = crypto.createHash( "sha256" )
    .update( `${sPath}:${sRange}`, "utf8" )
    .digest( "hex" ).slice( 0, 8 );
  return sType === "impl" ? "#im-" + sHash : "#pf-" + sHash;
};

// @implements s-x5ol0d@e803f39
// @implements s-v76hlt@8f84f19
// @implements s-66q4xz@6b89eca
// @implements s-rhxy5e@4a64fdb
// @implements s-1xji25@cf98878
// @implements s-f6hd06@7ed340e
// @implements s-5emu6e@aa92ff5
// @implements s-b5yw5x@678c30d
// @tested-by #t-6r4slb
// @tested-by #t-ybn0le
// @tested-by #t-ydf76t
// @tested-by #t-c0utsm
// @tested-by #t-qy1vbg
// @tested-by #t-ohe6qc
const faTreeData = ( aModel ) => {
  const maNode = new Map();
  const maEdge = new Map();
  const vaImplGroup = [];
  const maSource = faTreeSources( aModel );

  const fAddNode = ( sType, sKey, aExtra = {}) => {
    if( !asType.has( sType ) || typeof sKey !== "string" || sKey === "" ){
      return null;
    }
    const sId = fsNodeId( sType, sKey );
    if( !maNode.has( sId )){
      maNode.set( sId, {
        id: sId,
        sType,
        sKey,
        sPath: null,
        nLine: null,
        sText: "",
        vaUnit: [],
        vaLocation: [],
        ...aExtra
      });
    }
    return maNode.get( sId );
  };

  const fAddEdge = ( sFrom, sTo, sRelation, aLocation = null ) => {
    if( !maNode.has( sFrom ) || !maNode.has( sTo )){ return;}
    const sKey = JSON.stringify([ sFrom, sTo, sRelation ]);
    let aEdge = maEdge.get( sKey );
    if( aEdge === undefined ){
      aEdge = { sFrom, sTo, sRelation, vaLocation: [] };
      maEdge.set( sKey, aEdge );
    }
    if( aLocation !== null ){
      const sLocation = JSON.stringify( aLocation );
      if( !aEdge.vaLocation.some(( aOld ) => JSON.stringify( aOld ) === sLocation )){
        aEdge.vaLocation.push( aLocation );
      }
    }
  };

  const fAssociateTag = ( aSource, aRef, sNodeId ) => {
    if( !aSource || !Number.isInteger( aRef.nLine ) || !aRef.sText ){ return;}
    const sToken = aRef.sText.match(
      /@(?:spec|implements|tested-by|checks|proves|guards|follows|test-implements)\s+[^\s]+/
    )?.[ 0 ];
    if( !sToken ){ return;}
    const nLineStart = fnLineOffset( aSource.sText, aRef.nLine );
    const nTagStart = aSource.sText.indexOf( sToken, nLineStart );
    const aTag = aSource.vaTag.find(( aEntry ) => aEntry.nStart === nTagStart );
    if( aTag ){ aTag.sNodeId = sNodeId;}
  };

  ( aModel.vaMarker || [])
    .filter(( aMarker ) => (
      [ "m", "s", "i", "g" ].includes( aMarker.sType )
      && !aMarker.bMalformed
      && typeof aMarker.sId === "string"
    ))
    .forEach(( aMarker ) => {
      const aNode = fAddNode( aMarker.sType, aMarker.sId, {
        sPath: aMarker.sPath,
        nLine: aMarker.nLine,
        sText: aMarker.sTextIncluded || aMarker.sTextRaw || ""
      });
    });

  ( aModel.vaTestParsed || []).forEach(( aTest ) => {
    const aNode = fAddNode( "t", aTest.sPath, {
      sPath: aTest.sPath,
      sSourcePath: aTest.sPath,
      vaUnit: ( aTest.vaCall || [])
        .filter(( aCall ) => aCall.sKind === "test")
        .map(( aCall ) => ({
          nLine: aCall.nLine + 1,
          sName: aCall.sName || ""
        }))
        .sort(( aA, aB ) => aA.nLine - aB.nLine)
    });
    const aSource = maSource.get( aTest.sPath );
    ( aTest.vaCall || []).filter(( aCall ) => aCall.sKind === "test"
      && typeof aCall.sUnitId === "string")
      .forEach(( aCall ) => {
        const aUnit = fAddNode( "tu", aCall.sUnitId, {
          sPath: aTest.sPath,
          sSourcePath: aTest.sPath,
          nLine: aCall.nFirstLine,
          nEndLine: aCall.nLastLine,
          sText: aCall.sBody,
          nSnippetStart: aCall.nStart,
          nSnippetEnd: aCall.nEnd
        });
        fAddEdge( aNode.id, aUnit.id, "contains", {
          sPath: aTest.sPath,
          nStartLine: aCall.nFirstLine,
          nEndLine: aCall.nLastLine
        });
        ( aCall.vaStmt || []).forEach(( aStmt ) => fAddEdge(
          aUnit.id, fsNodeId( "s", aStmt.sId ), "proves", {
            sPath: aTest.sPath, nLine: aCall.nLine + 1
          }
        ));
        ( aCall.vaStmtGuard || []).forEach(( aStmt ) => fAddEdge(
          aUnit.id, fsNodeId( "s", aStmt.sId ), "guards", {
            sPath: aTest.sPath, nLine: aCall.nLine + 1
          }
        ));
        if( aSource ){
          aSource.vaTag.push({
            sToken: "#" + aCall.sUnitId,
            nStart: aCall.nStart,
            nEnd: aCall.nStart,
            nSnippetStart: aCall.nStart,
            nSnippetEnd: aCall.nEnd,
            sGroupKey: "virtual-unit:" + aCall.sUnitId,
            sNodeId: aUnit.id,
            bVirtual: true
          });
        }
      });
  });

  ( aModel.vaTestParsed || []).forEach(( aTest ) => {
    const maRegion = new Map();
    [
      ...( aTest.vaLink || []).map(( aLink ) => ({ aLink, sRelation: "proves" })),
      ...( aTest.vaGuard || []).map(( aLink ) => ({ aLink, sRelation: "guards" }))
    ]
      .filter(({ aLink }) => aLink.sReason === null
        && aLink.nSourceStartLine !== undefined )
      .forEach(({ aLink, sRelation }) => {
        const sRegion = `${sRelation}:${aLink.nSourceStartLine}-${aLink.nSourceEndLine}`;
        const vaLink = maRegion.get( sRegion ) || [];
        vaLink.push({ aLink, sRelation }); maRegion.set( sRegion, vaLink );
      });
    maRegion.forEach(( vaLink, sRegion ) => {
      const [ sRelation, sRange ] = sRegion.split( ":" );
      const [ nStart, nEnd ] = sRange.split( "-" ).map( Number );
      const nStartAt = fnLineOffset( aTest.sText, nStart );
      const nEndAt = fnLineOffset( aTest.sText, nEnd );
      const bHasTest = aTest.vaCall.some(( aCall ) => aCall.sKind === "test"
        && aCall.nStart < nEndAt && aCall.nEnd > nStartAt);
      if( !bHasTest ){ return;}
      const sType = sRelation === "proves" ? "proof" : "t";
      const sKey = sType === "proof"
        ? fsSyntheticKey( sType, aTest.sPath, nStart, nEnd - 1 )
        : `${aTest.sPath}:L${nStart}-L${nEnd - 1}`;
      const aNode = fAddNode( sType, sKey, {
        sPath: aTest.sPath, sSourcePath: aTest.sPath,
        nLine: nStart,
        nEndLine: nEnd - 1,
        sText: aTest.sText.split( "\n" ).slice( nStart - 1, nEnd - 1 ).join( "\n" )
      });
      const aSource = maSource.get( aTest.sPath );
      vaLink.forEach(({ aLink }) => fAssociateTag( aSource, aLink, aNode.id ));
      vaLink.forEach(({ aLink, sRelation }) => fAddEdge(
        aNode.id, fsNodeId( "s", aLink.sId ), sRelation, {
          sPath: aTest.sPath, nLine: aLink.nLine,
          nStartLine: nStart, nEndLine: nEnd - 1
        }
      ));
    });
  });

  ( aModel.vaCode || []).forEach(( aFile ) => fAddNode( "c", aFile.sPath, {
    sPath: aFile.sPath, sSourcePath: aFile.sPath
  }));

  ( aModel.aRootRefs?.vaList || [])
    .filter(( aList ) => aList.sReason === null && aList.aMarker?.sType === "s")
    .forEach(( aList ) => ( aList.vaRef || [])
      .filter(( aRef ) => (
        aRef.sReason === null
        && [ "m", "s" ].includes( aRef.aTarget?.sType )
      ))
      .forEach(( aRef ) => fAddEdge(
        fsNodeId( "s", aList.aMarker.sId ),
        fsNodeId( aRef.aTarget.sType, aRef.aTarget.sId ),
        "derived from",
        { sPath: aList.aMarker.sPath, nLine: aList.aMarker.nLine }
      )));

  // @implements s-9eh7mg@8812896
  // @tested-by #t-sgesif
  ( aModel.vaSupersession || []).forEach(( aEntry ) => fAddEdge(
    fsNodeId( "m", aEntry.sOld ), fsNodeId( "m", aEntry.sNew ),
    "superseded by", {
      sPath: aEntry.aOld.sPath, nLine: aEntry.aOld.nLine
    }
  ));

  ( aModel.aRootRefs?.vaInclusion || [])
    .filter(( aInclusion ) => (
      aInclusion.sReason === null
      && aInclusion.aMarker?.sType === "s"
      && [ "m", "s" ].includes( aInclusion.aTarget?.sType )
    ))
    .forEach(( aInclusion ) => fAddEdge(
      fsNodeId( "s", aInclusion.aMarker.sId ),
      fsNodeId( aInclusion.aTarget.sType, aInclusion.aTarget.sId ),
      "includes",
      { sPath: aInclusion.aMarker.sPath, nLine: aInclusion.aMarker.nLine }
    ));

  const fAddCodeRegion = ( aRef, sRelation, sTargetType, sTargetId ) => {
    const sPathCode = aRef.sPathCode || aRef.sPath;
    const sCodeId = fsNodeId( "c", sPathCode );
    const aNode = maNode.get( sCodeId );
    if( aNode !== undefined ){
      aNode.vaLocation.push({
        nLine: aRef.nLine,
        sId: aRef.sId,
        sRelation
      });
    }
    const aFile = aModel.vaCode.find(( aEntry ) => aEntry.sPath === sPathCode );
    if( aFile === undefined ){ return;}
    if( aRef.bFileWide || aRef.nSourceStartLine === undefined ){
      fAssociateTag( maSource.get( sPathCode ), aRef, sCodeId );
      fAddEdge( sCodeId, fsNodeId( sTargetType, sTargetId ), sRelation, {
        sPath: sPathCode, nLine: aRef.nLine
      });
      return;
    }
    const aRange = faSourceRegion( aFile, aRef );
    const nEndLine = aRange.nStartLine
      + Math.max( 0, aRange.sText.split( "\n" ).length - 1 );
    const sRegionKey = `${sPathCode}:L${aRange.nStartLine}-L${nEndLine}`;
    const aRegion = fAddNode( "c", sRegionKey, {
      sPath: sPathCode, sSourcePath: sPathCode,
      nLine: aRange.nStartLine, nEndLine, sText: aRange.sText
    });
    fAssociateTag( maSource.get( sPathCode ), aRef, aRegion.id );
    fAddEdge( aRegion.id, fsNodeId( sTargetType, sTargetId ), sRelation, {
      sPath: sPathCode,
      nLine: aRef.nLine,
      nStartLine: aRange.nStartLine,
      nEndLine
    });
  };

  ( aModel.aLines?.vaImplements || []).forEach(( aRef ) => {
    if( aRef.sReason !== null ){ return;}
    const sPathCode = aRef.sPathCode || aRef.sPath;
    const aFile = aModel.vaCode.find(( aEntry ) => aEntry.sPath === sPathCode );
    if( aFile === undefined ){ return;}
    const bWholeFile = aRef.bFileWide || aRef.nSourceStartLine === undefined;
    const aRange = faSourceRegion( aFile, aRef );
    const nEndLine = aRange.nStartLine
      + Math.max( 0, aRange.sText.split( "\n" ).length - 1 );
    const sKey = fsSyntheticKey(
      "impl", sPathCode, aRange.nStartLine, nEndLine, bWholeFile
    );
    const aNode = fAddNode( "impl", sKey, {
      sPath: sPathCode, sSourcePath: sPathCode,
      nLine: bWholeFile ? null : aRange.nStartLine,
      nEndLine: bWholeFile ? null : nEndLine,
      sText: aRange.sText
    });
    aNode.sContainingFile = sPathCode;
    vaImplGroup.push({ aNode, sPathCode, bWholeFile,
      nStart: aRange.nStartLine, nEnd: nEndLine });
    fAssociateTag( maSource.get( sPathCode ), aRef, aNode.id );
    fAddEdge( aNode.id, fsNodeId( "s", aRef.sId ), "implements", {
      sPath: sPathCode,
      nLine: aRef.nLine,
      nStartLine: bWholeFile ? null : aRange.nStartLine,
      nEndLine: bWholeFile ? null : nEndLine
    });
  });

  ( aModel.aLines?.vaTestedBy || []).forEach(( aRef ) => {
    const sTestPath = aRef.sTestPath || aRef.sTarget;
    const sTargetType = aRef.sTestUnitId === null ? "t" : "tu";
    const sTargetId = aRef.sTestUnitId === null
      ? sTestPath : aRef.sTestUnitId;
    fAddCodeRegion( aRef, "tested by", sTargetType, sTargetId );
    if( aRef.sReason !== null ){ return;}
    const sPathCode = aRef.sPathCode || aRef.sPath;
    vaImplGroup.filter(( aGroup ) => aGroup.sPathCode === sPathCode
      && (aGroup.bWholeFile || aRef.bFileWide
        || (aRef.nSourceStartLine <= aGroup.nEnd
          && aRef.nSourceEndLine - 1 >= aGroup.nStart)))
      .forEach(( aGroup ) => fAddEdge(
        aGroup.aNode.id, fsNodeId( sTargetType, sTargetId ), "tested by", {
          sPath: sPathCode, nLine: aRef.nLine,
          nStartLine: aRef.nSourceStartLine ?? null,
          nEndLine: aRef.nSourceEndLine === undefined
            ? null : aRef.nSourceEndLine - 1
        }
      ));
  });

  ( aModel.aLines?.vaChecks || []).forEach(( aRef ) => {
    fAddCodeRegion( aRef, "checks", "i", aRef.sId );
  });
  ( aModel.aLines?.vaFollows || []).forEach(( aRef ) => fAssociateTag(
    maSource.get( aRef.sPathCode || aRef.sPath ), aRef,
    fsNodeId( "c", aRef.sPathCode || aRef.sPath )
  ));
  ( aModel.aLines?.vaFollows || []).filter(( aRef ) => aRef.sReason === null )
    .forEach(( aRef ) => fAddEdge(
      fsNodeId( "c", aRef.sPathCode || aRef.sPath ),
      fsNodeId( "g", aRef.sId ),
      "follows",
      { sPath: aRef.sPathCode || aRef.sPath, nLine: aRef.nLine }
    ));

  fApplyTaggedSnippets( maSource, maNode );

  maNode.forEach(( aNode ) => {
    if( ![ "impl", "proof" ].includes( aNode.sType )){ return;}
    const aSource = maSource.get( aNode.sPath );
    const aDirective = aSource?.vaTag.find(( aTag ) => (
      aTag.sNodeId === aNode.id && !aTag.bVirtual
    ));
    if( !aSource || !aDirective ){ return;}
    const vsLine = aSource.sText.split( "\n" );
    let nLastLineIndex = aSource.sText.slice( 0, aDirective.nStart )
      .split( "\n" ).length - 1;
    while( nLastLineIndex + 1 < vsLine.length
      && fbConcordDirectiveLine( vsLine[ nLastLineIndex + 1 ] )
    ){
      nLastLineIndex++;
    }
    const nLastLineStart = fnLineOffset( aSource.sText, nLastLineIndex + 1 );
    const nAfterLastLine = fnLineOffset( aSource.sText, nLastLineIndex + 2 );
    let aLastDirective = aDirective;
    aSource.vaTag.forEach(( aTag ) => {
      if( aTag.bVirtual || !aTag.sToken.startsWith( "@" )
        || aTag.nStart < nLastLineStart || aTag.nStart >= nAfterLastLine
        || aTag.nStart < aLastDirective.nStart
      ){ return;}
      aLastDirective = aTag;
    });
    const sLastLine = vsLine[ nLastLineIndex ] || "";
    const nTagLineStart = fnLineOffset( aSource.sText, nLastLineIndex + 1 );
    const nTokenStart = aLastDirective.nStart - nTagLineStart;
    const nTokenEnd = aLastDirective.nEnd - nTagLineStart;
    const sCommentedPseudo = sLastLine.slice( 0, nTokenStart )
      + aNode.sKey + sLastLine.slice( nTokenEnd );
    aSource.vaTag.push({
      sToken: sCommentedPseudo,
      nStart: nAfterLastLine, nEnd: nAfterLastLine,
      nSnippetStart: aNode.nSnippetStart ?? aDirective.nSnippetStart ?? nStart,
      nSnippetEnd: aNode.nSnippetEnd ?? aDirective.nSnippetEnd ?? nStart,
      sSnippetText: aNode.sText,
      sGroupKey: "synthetic-tag:" + aNode.id,
      sNodeId: aNode.id,
      bVirtual: true,
      bPseudo: true
    });
  });

  const vaNode = Array.from( maNode.values()).sort(( aA, aB ) => (
    [ "m", "s", "g", "i", "t", "tu", "proof", "impl", "c" ].indexOf( aA.sType )
      - [ "m", "s", "g", "i", "t", "tu", "proof", "impl", "c" ].indexOf( aB.sType )
      || aA.sKey.localeCompare( aB.sKey )
  ));
  vaNode.forEach(( aNode ) => { aNode.sLabel = fsNodeLabel( aNode ); });
  const vaEdge = Array.from( maEdge.values()).sort(( aA, aB ) => (
    aA.sFrom.localeCompare( aB.sFrom )
    || aA.sRelation.localeCompare( aB.sRelation )
    || aA.sTo.localeCompare( aB.sTo )
  ));
  const maFileKind = new Map();
  const fAddFileKind = ( sPath, sKind ) => {
    const asKind = maFileKind.get( sPath ) || new Set();
    asKind.add( sKind );
    maFileKind.set( sPath, asKind );
  };
  ( aModel.vaSpecParsed || []).forEach(( aSpec ) => {
    ( aSpec.vaMarker || []).forEach(( aMarker ) => {
      if( aMarker.sType === "m" ){ fAddFileKind( aSpec.sPath, "m" );}
      if( aMarker.sType === "g" ){ fAddFileKind( aSpec.sPath, "g" );}
      if( [ "s", "i" ].includes( aMarker.sType ) ){
        fAddFileKind( aSpec.sPath, "s" );
      }
    });
  });
  ( aModel.vaTestParsed || []).forEach(( aTest ) => fAddFileKind( aTest.sPath, "t" ));
  ( aModel.vaCode || []).forEach(( aFile ) => fAddFileKind( aFile.sPath, "c" ));
  maSource.forEach(( aSource ) => {
    aSource.vaNavigationGroup = [];
    faNavigationGroups( aSource );
    fAssignNavigationTags( aSource, maNode );
  });
  // @implements s-3xlcr2@b007491
  // @tested-by #t-ohe6qc
  return {
    vaNode, vaEdge,
    vaSource: Array.from( maSource.values()).map(( aSource ) => {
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
        vaKind: Array.from( maFileKind.get( aSource.sPath ) || [] ),
        vaTag, vaNavigationGroup: aSource.vaNavigationGroup
      };
    })
  };
};

// @implements s-wtqhwy@8d1f634
const fsJsonForHtml = ( aData ) => JSON.stringify( aData )
  .replace( /</g, "\\u003c" )
  .replace( />/g, "\\u003e" )
  .replace( /&/g, "\\u0026" )
  .replace( /\u2028/g, "\\u2028" )
  .replace( /\u2029/g, "\\u2029" );

// @implements s-18beuw@d38fd97
// @implements s-fnp72m@24bf7f0
// @implements s-l54zgw@cc044b3
// @implements s-5nelav@f630bf9
// @implements s-krpml7@e342090
// @implements s-21fca6@b0a68e6
// @implements s-idz0d3@54e2048
// @implements s-0jh0fh@0536080
// @implements s-po5x3x@3737857
// @implements s-0scbtx@4f74d02
// @implements s-p7cquo@02302ec
// @implements s-n2fi4h@daa455b
// @implements s-vg8mup@d04d2d8
// @implements s-fjsmy1@23f2f82
// @implements s-492yro@a2ad089
// @implements s-wtqhwy@8d1f634
// @implements s-fjnkuo@f4faa67
// @implements s-znpy76@6235307
// @implements s-bmmmrm@ba80c44
// @implements s-i9jl91@d8b6327
// @implements s-f6hd06@7ed340e
// @implements s-g26vpi@638e2d0
// @implements s-mj7kdq@56dfa72
// @implements s-56duwf@d2daae1
// @tested-by #t-ohe6qc
// @tested-by #t-c0utsm
// @tested-by #t-qy1vbg
// @tested-by #t-4ldtw5
// @tested-by #t-lik7je
// @tested-by #t-xyssyg
// @tested-by #t-ovux5z
const fsTreePage = ( aData ) => {
  const sTemplate = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Concord graph browser</title>
<style>
:root { color-scheme: light dark; --bg:#f3f6fa; --panel:#fff; --text:#16283c; --muted:#53677c; --line:#d9e1e9; --accent:#146c7a; --soft:#e4f1f3; font:16px/1.5 system-ui,-apple-system,sans-serif; }
@media (prefers-color-scheme: dark) { :root { --bg:#101922; --panel:#182532; --text:#e6edf4; --muted:#9eb0c0; --line:#344757; --accent:#77c6d2; --soft:#203a43; } }
* { box-sizing:border-box; }
body { margin:0; height:100vh; display:flex; flex-direction:column; overflow:hidden; background:var(--bg); color:var(--text); }
header { padding:1.4rem clamp(1rem,4vw,3rem); border-bottom:1px solid var(--line); background:var(--panel); }
h1 { margin:0; font-size:1.5rem; }
.lede { color:var(--muted); margin:.3rem 0 1rem; }
.layout { flex:1; min-height:0; display:grid; grid-template-columns:minmax(18rem, 34%) 1fr; gap:1rem; padding:1rem clamp(.7rem,2vw,1.5rem); }
nav,.detail { min-height:0; overflow:auto; background:var(--panel); border:1px solid var(--line); border-radius:.7rem; }
nav { height:100%; }
#file-tabs { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); position:sticky; top:0; z-index:1; padding:.45rem; gap:.2rem; background:var(--panel); border-bottom:1px solid var(--line); }
#file-tabs button { border:0; border-radius:.4rem; padding:.5rem .2rem; color:var(--muted); background:transparent; font:inherit; font-size:.82rem; cursor:pointer; }
#file-tabs button[aria-selected="true"] { color:var(--text); background:var(--soft); font-weight:700; }
#file-tree { list-style:none; margin:0; padding:.5rem; display:grid; gap:.3rem; }
.file-entry { min-width:0; }
.file-button,.tag-button { width:100%; text-align:left; border:0; border-radius:.4rem; padding:.5rem .55rem; color:var(--text); background:transparent; font:inherit; overflow-wrap:anywhere; cursor:pointer; }
.navigation-group-button { display:block; width:100%; text-align:left; border:0; border-radius:.35rem; padding:.35rem .45rem; color:var(--muted); background:transparent; font:600 .9rem/1.35 system-ui,-apple-system,sans-serif; text-decoration:none; overflow-wrap:anywhere; cursor:pointer; }
.navigation-group-button:hover { color:var(--accent); background:var(--soft); }
.file-button:hover,.tag-button:hover,.file-button[aria-current="true"],.tag-button[aria-current="page"],.navigation-group-button[aria-current="page"] { background:var(--soft); }
.file-button { font-weight:650; }
.file-button[aria-current="true"],.tag-button[aria-current="page"],.navigation-group-button[aria-current="page"] { box-shadow:inset 3px 0 var(--accent); }
.file-caret { display:inline-block; width:1.1em; color:var(--accent); }
.file-tags { list-style:none; margin:0 0 0 .65rem; padding:.2rem 0 .4rem .5rem; border-left:1px solid var(--line); }
.tag-button { display:block; color:var(--accent); font:700 .88rem/1.4 ui-monospace,SFMono-Regular,Menlo,monospace; text-decoration:none; }
.tag-button[aria-current="true"] { box-shadow:inset 3px 0 var(--accent); }
button:focus-visible,a:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }
.detail { padding:clamp(1rem,3vw,2rem); min-width:0; }
.detail h2 { margin:.1rem 0; overflow-wrap:anywhere; }
.meta,.empty { color:var(--muted); }
pre { white-space:pre-wrap; overflow-wrap:anywhere; font:.92rem/1.55 ui-monospace,SFMono-Regular,Menlo,monospace; padding:1rem; border:1px solid var(--line); border-radius:.5rem; background:var(--bg); }
#breadcrumbs { margin:0 0 1rem; color:var(--muted); font-size:.9rem; }
#breadcrumbs ol { display:flex; flex-wrap:wrap; align-items:center; gap:.35rem; list-style:none; margin:0; padding:0; }
#breadcrumbs li+li::before { content:"›"; margin-right:.35rem; color:var(--muted); }
#breadcrumbs button { border:0; padding:0; color:var(--accent); background:transparent; font:inherit; cursor:pointer; }
#breadcrumbs [aria-current="page"] { color:var(--text); font-weight:700; }
#source-title a { color:var(--accent); text-decoration:underline; }
#source-location { margin:-.65rem 0 1rem; color:var(--muted); font-size:.9rem; }
#source-location a { color:var(--accent); }
#source-view { min-width:0; overflow:auto; }
#source-file { min-height:12rem; }
#source-file.source-plain { white-space:pre-wrap; overflow-wrap:anywhere; font:.92rem/1.55 ui-monospace,SFMono-Regular,Menlo,monospace; padding:1rem; border:1px solid var(--line); border-radius:.5rem; background:var(--bg); }
#source-file.markdown-snippet { white-space:normal; overflow-wrap:anywhere; font:inherit; padding:0; border:0; background:transparent; }
#source-file.markdown-snippet h1,#source-file.markdown-snippet h2,#source-file.markdown-snippet h3,#source-file.markdown-snippet h4,#source-file.markdown-snippet h5,#source-file.markdown-snippet h6 { line-height:1.25; }
#source-file.markdown-snippet blockquote,.context-text.markdown-snippet blockquote { margin:.75rem 0; padding:.2rem .9rem; border-left:3px solid var(--accent); color:var(--muted); }
#context-path .context-text.markdown-snippet { white-space:normal; }
#source-file.markdown-snippet ul,#source-file.markdown-snippet ol { padding-left:1.5rem; }
#source-file.markdown-snippet code { padding:.08rem .25rem; border-radius:.25rem; background:var(--soft); font: .9em ui-monospace,SFMono-Regular,Menlo,monospace; }
#source-file .source-code { margin:0; }
.token-comment { color:#6b7280; font-style:italic; }
.token-string { color:#13804a; }
.token-keyword { color:#7757b7; font-weight:650; }
.token-number { color:#b05b12; }
.token-markup { color:#146c7a; font-weight:650; }
#source-file a { color:inherit; text-decoration:none; }
#source-file a:focus-visible { outline:3px solid var(--accent); }
.source-tag .tag { color:var(--accent); font-weight:700; }
#source-file .source-tag a.source-tag-local { color:inherit; text-decoration:none; }
#source-file a.source-reference-tag { color:var(--accent); text-decoration:underline; }
.node-relations { margin-top:1.25rem; padding-top:1rem; border-top:1px solid var(--line); }
.node-relations h3 { margin:0 0 .5rem; font-size:1rem; }
.node-relations ul { list-style:none; margin:0; padding:0; display:grid; gap:.35rem; }
.node-relations .relationship-targets { margin:.25rem 0 .35rem .8rem; padding-left:.75rem; border-left:1px solid var(--line); }
.node-relations a { color:var(--accent); }
.node-relations [aria-current="page"] { font-weight:700; }
.source-tag-selected { background:var(--soft); outline:2px solid var(--accent); }
.source-tag-current { color:var(--text); font-weight:700; text-decoration:none; }
.context-path { display:grid; gap:0; margin:0 0 1.25rem; }
.context-card { border:1px solid var(--line); border-radius:.55rem; background:var(--bg); overflow:hidden; }
.context-heading { display:block; padding:.5rem .7rem; color:var(--accent); font-size:.82rem; }
.context-heading a,.context-locations a { color:var(--accent); }
.context-locations { display:flex; gap:.8rem; padding:0 .7rem .65rem; font-size:.8rem; }
.context-text { margin:0; padding:.2rem .7rem .7rem; white-space:pre-wrap; overflow-wrap:anywhere; }
.context-collapsed { width:100%; min-height:2.5rem; padding:.45rem .7rem; border:1px solid var(--line); border-radius:.45rem; background:var(--bg); color:var(--accent); text-align:left; font:inherit; cursor:pointer; }
.context-arrow { height:1.7rem; color:var(--accent); text-align:center; line-height:1.7rem; font-weight:700; }
@media(max-width:760px) { body { height:auto; min-height:100vh; overflow:auto; } .layout { flex:none; grid-template-columns:1fr; } nav { height:auto; max-height:42vh; } .detail { height:58vh; } }
</style>
</head>
<body>
<header>
  <h1>Concord graph browser</h1>
  <p class="lede">Browse Concord files, expand their tags, and follow each tag to its source.</p>
</header>
<div class="layout">
  <nav id="left-pane" aria-label="Concord files">
    <div id="file-tabs" role="tablist" aria-label="Artifact file type">
      <button type="button" role="tab" id="tab-m" data-kind="m" aria-controls="file-tree" aria-selected="true">Motives</button>
      <button type="button" role="tab" id="tab-s" data-kind="s" aria-controls="file-tree" aria-selected="false">Specs</button>
      <button type="button" role="tab" id="tab-g" data-kind="g" aria-controls="file-tree" aria-selected="false">Guidance</button>
      <button type="button" role="tab" id="tab-t" data-kind="t" aria-controls="file-tree" aria-selected="false">Tests</button>
      <button type="button" role="tab" id="tab-c" data-kind="c" aria-controls="file-tree" aria-selected="false">Code</button>
    </div>
    <ul id="file-tree" role="tabpanel" aria-labelledby="tab-m"></ul>
  </nav>
  <main class="detail" id="source-view" aria-live="polite">
    <div id="breadcrumbs" role="navigation" aria-label="Breadcrumb" hidden><ol></ol></div>
    <div id="context-path" class="context-path" role="region" aria-label="Motive and specification context" hidden></div>
    <h2 id="source-title">Choose a file</h2>
    <div id="source-location" hidden></div>
    <p id="source-empty" class="empty">Select a file from the tree on the left to inspect its source and tags.</p>
    <div id="source-file" hidden></div>
    <section id="node-relations" class="node-relations" aria-label="Tag relationships" hidden>
      <h3>Relationships</h3>
      <ul id="node-relations-list"></ul>
    </section>
  </main>
</div>
<script type="application/json" id="graph-data">__GRAPH_DATA__</script>
<script>
"use strict";
const aGraph = JSON.parse( document.getElementById( "graph-data" ).textContent );
const maNode = new Map( aGraph.vaNode.map(( aNode ) => [ aNode.id, aNode ]));
const maSource = new Map(( aGraph.vaSource || []).map(( aSource ) => [ aSource.sPath, aSource ]));
const aTypeName = { m: "Motive", s: "Specification", g: "Guidance",
  i: "Interactive check", tu: "Test unit", t: "Test file", c: "Implementation file",
  impl: "Implementation", proof: "Proof" };
const fsNodeTagLabel = ( aNode ) => [ "m", "s", "g", "i" ].includes( aNode.sType )
  || aNode.sType === "tu"
    ? "#" + aNode.sKey.replace( /^#/, "" ) : aNode.sKey;
const aTabName = { m: "Motives", s: "Specs", g: "Guidance", t: "Tests", c: "Code" };
const eLeftPane = document.getElementById( "left-pane" );
const eFileTabs = document.getElementById( "file-tabs" );
const eFileTree = document.getElementById( "file-tree" );
const eSourceView = document.getElementById( "source-view" );
const eSourceTitle = document.getElementById( "source-title" );
const eSourceLocation = document.getElementById( "source-location" );
const eSourceEmpty = document.getElementById( "source-empty" );
const eSourceFile = document.getElementById( "source-file" );
const eNodeRelations = document.getElementById( "node-relations" );
const eNodeRelationsList = document.getElementById( "node-relations-list" );
let sSelected = null;
let vaBreadcrumb = [];
let sActiveTab = "m";
let sCurrentPath = null;
let sSelectedTagKey = null;
let sSelectedNavigationGroupKey = null;
const asExpandedFile = new Set();
let aExpandedFileView = null;
let nFileMotionId = 0;
let vaFileAnimations = [];
let vaFileMotionNodes = [];

// @implements s-futoa8@319ac67
// @tested-by #t-welhyr
const fCancelFileTransition = () => {
  nFileMotionId++;
  vaFileAnimations.forEach(( aAnimation ) => aAnimation.cancel?.());
  vaFileMotionNodes.forEach(( eNode ) => {
    if( eNode.classList.contains( "file-tags-rolling-up" )){
      eNode.remove();
      return;
    }
    eNode.style.removeProperty( "height" );
    eNode.style.removeProperty( "overflow" );
    eNode.style.removeProperty( "opacity" );
  });
  vaFileAnimations = [];
  vaFileMotionNodes = [];
};

const faNodeSourceTag = ( aNode ) => {
  const aSource = aNode?.sPath ? maSource.get( aNode.sPath ) : null;
  const aTag = aSource?.vaTag.find(( aEntry ) => aEntry.sNodeId === aNode.id );
  if( !aSource || !aTag ){ return null;}
  const nStartLine = aSource.sText.slice( 0, aTag.nSnippetStart ).split( "\\n" ).length;
  let nEndLine = aSource.sText.slice( 0, aTag.nSnippetEnd ).split( "\\n" ).length;
  if( aTag.nSnippetEnd > 0
    && aSource.sText[ aTag.nSnippetEnd - 1 ] === "\\n" ){ nEndLine--;}
  return { aSource, aTag, nStartLine, nEndLine: Math.max( nStartLine, nEndLine ) };
};

const fe = ( sTag, sText, sClass = "" ) => {
  const e = document.createElement( sTag );
  if( sText !== null ){ e.textContent = sText;}
  if( sClass ){ e.className = sClass;}
  return e;
};

const fsTagKey = ( sPath, aTag ) => aTag.bPseudo
  ? sPath + "#pseudo:" + aTag.sNodeId
  : sPath + "#" + aTag.nStart;

const fRenderBreadcrumb = () => {
  const eBreadcrumb = document.getElementById( "breadcrumbs" );
  const eItems = eBreadcrumb.querySelector( "ol" );
  eItems.replaceChildren();
  const nLastMotive = vaBreadcrumb.reduce(( nLast, sId, nIndex ) => (
    maNode.get( sId )?.sType === "m" ? nIndex : nLast
  ), -1 );
  let vaEntry = [];
  if( nLastMotive >= 0 ){
    const vaAfterMotive = vaBreadcrumb.slice( nLastMotive )
      .map(( sId, nOffset ) => ({ sId, nIndex: nLastMotive + nOffset }));
    vaEntry = vaAfterMotive.length <= 4
      ? vaAfterMotive
      : [ vaAfterMotive[ 0 ], null, ...vaAfterMotive.slice( -2 ) ];
  }
  else{
    vaEntry = vaBreadcrumb.length <= 4
      ? vaBreadcrumb.map(( sId, nIndex ) => ({ sId, nIndex }))
      : [ null, ...vaBreadcrumb.slice( -3 ).map(( sId, nOffset ) => ({
        sId, nIndex: vaBreadcrumb.length - 3 + nOffset
      })) ];
  }
  vaEntry.forEach(( aEntry ) => {
    const eItem = fe( "li", null );
    if( aEntry === null ){
      const eEllipsis = fe( "span", "…" );
      eEllipsis.setAttribute( "aria-label", "Earlier navigation steps omitted" );
      eItem.appendChild( eEllipsis );
    }
    else{
      const aNode = maNode.get( aEntry.sId );
      if( aEntry.nIndex === vaBreadcrumb.length - 1 ){
        const eCurrent = fe( "span", fsNodeTagLabel( aNode ));
        eCurrent.setAttribute( "aria-current", "page" );
        eItem.appendChild( eCurrent );
      }
      else{
        const eButton = fe( "button", fsNodeTagLabel( aNode ));
        eButton.type = "button";
        eButton.addEventListener( "click", () => fSelectNode(
          aEntry.sId,
          {
            bPushHistory: true,
            vaBreadcrumb: vaBreadcrumb.slice( 0, aEntry.nIndex + 1 )
          }
        ));
        eItem.appendChild( eButton );
      }
    }
    eItems.appendChild( eItem );
  });
  eBreadcrumb.hidden = vaEntry.length === 0;
};

// @implements s-u5vc2t@12a57fb
// @implements s-zfoabw@9492c91
// @implements s-les80t@46a7edf
// @implements s-ou7iko@18747da
// @tested-by #t-qy1vbg
// @tested-by #t-93zh4n
const fRenderContextPath = ( aSelected ) => {
  const ePath = document.getElementById( "context-path" );
  ePath.replaceChildren();
  ePath.hidden = true;
  if( ![ "s", "c", "t", "tu", "impl", "proof" ].includes( aSelected.sType ) ){ return;}
  let vaPath = vaBreadcrumb.filter(( sId ) => maNode.has( sId ));
  if( vaPath[ vaPath.length - 1 ] !== aSelected.id ){
    vaPath = vaPath.concat( aSelected.id );
  }
  let nMotive = vaPath.reduce(( nLast, sId, nIndex ) => (
    maNode.get( sId )?.sType === "m" ? nIndex : nLast
  ), -1 );
  if( nMotive < 0 ){
    const nSelectedSpec = vaPath.reduce(( nLast, sId, nIndex ) => (
      maNode.get( sId )?.sType === "s" ? nIndex : nLast
    ), -1 );
    const sAnchorSpec = aSelected.sType === "s"
      ? aSelected.id
      : nSelectedSpec >= 0 ? vaPath[ nSelectedSpec ] : null;
    const asSeen = new Set( sAnchorSpec === null ? [] : [ sAnchorSpec ] );
    let sCurrent = sAnchorSpec;
    const vaAncestor = [];
    while( sCurrent !== null && maNode.get( sCurrent )?.sType === "s" ){
      const aParent = aGraph.vaEdge.find(( aEdge ) => (
        aEdge.sFrom === sCurrent
        && aEdge.sRelation === "derived from"
        && [ "m", "s" ].includes( maNode.get( aEdge.sTo )?.sType )
        && !asSeen.has( aEdge.sTo )
      ));
      if( aParent === undefined ){ break;}
      sCurrent = aParent.sTo;
      asSeen.add( sCurrent );
      vaAncestor.unshift( sCurrent );
    }
    if( sAnchorSpec !== null ){
      vaPath = vaAncestor.concat( vaPath.slice( vaPath.indexOf( sAnchorSpec )));
    }
    nMotive = vaPath.reduce(( nLast, sId, nIndex ) => (
      maNode.get( sId )?.sType === "m" ? nIndex : nLast
    ), -1 );
  }
  const nContextStart = nMotive >= 0 ? nMotive : vaPath.reduce(( nLast, sId, nIndex ) => (
    maNode.get( sId )?.sType === "s" ? nIndex : nLast
  ), -1 );
  if( nContextStart < 0 ){ return;}
  vaPath = vaPath.slice( nContextStart, -1 );
  if( vaPath.length === 0 ){ return;}
  ePath.hidden = false;
  vaPath.forEach(( sId, nIndex ) => {
    const aNode = maNode.get( sId );
    if( [ "m", "s" ].includes( aNode.sType ) ){
      const eCard = fe( "section", null, "context-card" );
      const eHeading = fe( "div", null, "context-heading" );
      const eHeadingLink = fe( "a", fsNodeTagLabel( aNode ));
      eHeadingLink.href = "#node=" + encodeURIComponent( aNode.id );
      eHeadingLink.addEventListener( "click", ( e ) => {
        e.preventDefault();
        fSelectNode( aNode.id, { bPushHistory: true,
          vaBreadcrumb: vaBreadcrumb.slice( 0, vaBreadcrumb.indexOf( sId ) + 1 ) });
      });
      eHeading.appendChild( fe( "strong", aTypeName[ aNode.sType ] + " · " ));
      eHeading.appendChild( eHeadingLink );
      eCard.appendChild( eHeading );
      const eText = fe( "div", null, "context-text" );
      fRenderSelectedSnippet( aNode.sSourcePath || aNode.sPath, aNode.sText, eText );
      eText.classList.add( "context-text" );
      eCard.appendChild( eText );
      const aLocation = faNodeSourceTag( aNode );
      if( aLocation ){
        const eLocations = fe( "div", null, "context-locations" );
        const eFile = fe( "a", aLocation.aSource.sPath );
        eFile.href = "#file=" + encodeURIComponent( aLocation.aSource.sPath );
        eFile.addEventListener( "click", ( e ) => {
          e.preventDefault();
          fSelectFile( aLocation.aSource.sPath, {
            bPushHistory: true,
            sTab: fsKindForTag( aLocation.aSource, aLocation.aTag ),
            vaBreadcrumb: vaBreadcrumb.slice( 0, vaBreadcrumb.indexOf( sId ) + 1 )
          });
        });
        const sLineRange = aLocation.nStartLine === aLocation.nEndLine
          ? "L" + aLocation.nStartLine
          : "L" + aLocation.nStartLine + "-L" + aLocation.nEndLine;
        const eLines = fe( "a", sLineRange );
        eLines.href = "#node=" + encodeURIComponent( aNode.id );
        eLines.addEventListener( "click", ( e ) => {
          e.preventDefault();
          fSelectNode( aNode.id, { bPushHistory: true,
            vaBreadcrumb: vaBreadcrumb.slice( 0, vaBreadcrumb.indexOf( sId ) + 1 ) });
        });
        eLocations.append( eFile, eLines );
        eCard.appendChild( eLocations );
      }
      ePath.appendChild( eCard );
    }
    else{
      const eButton = fe( "button", aTypeName[ aNode.sType ] + " · "
        + fsNodeTagLabel( aNode ), "context-collapsed" );
      eButton.type = "button";
      eButton.dataset.contextNodeId = aNode.id;
      eButton.addEventListener( "click", () => fSelectNode( aNode.id, {
        bPushHistory: true,
        vaBreadcrumb: vaBreadcrumb.slice( 0, vaBreadcrumb.indexOf( sId ) + 1 )
      }));
      ePath.appendChild( eButton );
    }
    ePath.appendChild( fe( "div", "▼", "context-arrow" ));
  });
};

const fsKindForTag = ( aSource, aTag ) => {
  const sType = aTag.sNodeId?.split( ":" )[ 0 ];
  if( sType === "m" ){ return "m";}
  if( sType === "g" ){ return "g";}
  if( sType === "s" || sType === "i" ){ return "s";}
  if( sType === "proof" ){ return "t";}
  if( sType === "tu" ){ return "t";}
  if( sType === "impl" ){ return "c";}
  if( sType === "t" ){ return "t";}
  if( sType === "c" ){ return "c";}
  return aSource.vaKind?.[ 0 ] || "c";
};

const fsTreeTagLabel = ( sToken ) => {
  const aMarkerId = /^\{#([a-z]-[a-z0-9]+)/.exec( sToken );
  return aMarkerId ? "#" + aMarkerId[ 1 ] : sToken;
};

const fsTreeTagDisplay = ( aTag ) => {
  const aNode = aTag.sNodeId ? maNode.get( aTag.sNodeId ) : null;
  return aNode && [ "impl", "proof", "tu" ].includes( aNode.sType )
    ? ( aNode.sType === "tu" ? "#" + aNode.sKey : aNode.sKey )
    : fsTreeTagLabel( aTag.sToken );
};

const fsTagPreview = ( aSource, aTag ) => fsClipPreview(
  aTag.sSnippetText ?? aSource.sText.slice(
    aTag.nSnippetStart ?? aTag.nEnd,
    aTag.nSnippetEnd ?? aSource.sText.length
  ).trim()
);

// @implements s-s906ft@3ce402b
// @implements s-o5uz5a@9fe1c5c
// @implements s-46e2n8@39e7a8d
// @implements s-futoa8@319ac67
// @tested-by #t-48xluy
// @tested-by #t-irdg8w
// @tested-by #t-ovux5z
// @tested-by #t-welhyr
const fRenderFileTree = ( aMotion = null ) => {
  const nScrollTop = eLeftPane.scrollTop;
  const bFocusInside = eLeftPane.contains( document.activeElement );
  const eOldFocus = document.activeElement;
  const sFocusFile = eOldFocus?.dataset.filePath;
  const sFocusTag = eOldFocus?.dataset.tagKey;
  const sFocusNavigationGroup = eOldFocus?.dataset.navigationGroup;
  const sFocusTab = eOldFocus?.dataset.kind;
  const sPreviousExpanded = asExpandedFile.values().next().value || null;
  if( sPreviousExpanded ){
    const ePreviousEntry = Array.from(
      eFileTree.querySelectorAll( ".file-button" )
    ).find(( eFile ) => eFile.dataset.filePath === sPreviousExpanded )
      ?.parentElement;
    const ePreviousTags = ePreviousEntry?.querySelector(
      ":scope > .file-tags"
    );
    if( ePreviousTags ){
      aExpandedFileView = {
        sPath: sPreviousExpanded, eTags: ePreviousTags.cloneNode( true )
      };
    }
  }
  if( aMotion?.sClosingPath ){
    const eOldEntry = Array.from( eFileTree.querySelectorAll( ".file-button" ))
      .find(( eFile ) => eFile.dataset.filePath === aMotion.sClosingPath )
      ?.parentElement;
    aMotion.eClosingTags = eOldEntry?.querySelector( ":scope > .file-tags" )
      ?.cloneNode( true ) || ( aExpandedFileView?.sPath
        === aMotion.sClosingPath ? aExpandedFileView.eTags.cloneNode( true ) : null );
    if( aMotion.eClosingTags ){
      aMotion.eClosingTags.classList.add( "file-tags-rolling-up" );
      aMotion.eClosingTags.setAttribute( "aria-hidden", "true" );
      aMotion.eClosingTags.inert = true;
    }
  }
  eFileTabs.querySelectorAll( "[role=tab]" ).forEach(( eTab ) => {
    eTab.setAttribute( "aria-selected", String( eTab.dataset.kind === sActiveTab ));
  });
  eFileTree.setAttribute( "aria-labelledby", "tab-" + sActiveTab );
  eFileTree.replaceChildren();
  const vaFile = aGraph.vaSource
    .filter(( aSource ) => aSource.vaKind.includes( sActiveTab ))
    .sort(( aA, aB ) => aA.sPath.localeCompare( aB.sPath ));
  vaFile.forEach(( aSource ) => {
    const eItem = fe( "li", null );
    eItem.className = "file-entry";
    const bExpanded = asExpandedFile.has( aSource.sPath );
    const eFile = fe( "button", null, "file-button" );
    eFile.type = "button";
    eFile.dataset.filePath = aSource.sPath;
    eFile.setAttribute( "aria-expanded", String( bExpanded ));
    if( sCurrentPath === aSource.sPath && sSelectedTagKey === null
      && sSelectedNavigationGroupKey === null
    ){
      eFile.setAttribute( "aria-current", "true" );
    }
    eFile.appendChild( fe( "span", bExpanded ? "▾" : "▸", "file-caret" ));
    eFile.appendChild( fe( "span", aSource.sPath ));
    eFile.addEventListener( "click", ( e ) => {
      fSelectFile( aSource.sPath, {
        bPushHistory: true, bFromTree: true,
        nLeftViewportTop: e.currentTarget.getBoundingClientRect().top
      });
    });
    eItem.appendChild( eFile );
    if( bExpanded ){
      const asShownSynthetic = new Set();
      const fRenderTag = ( eParent, aTag ) => {
        const aTagNode = aTag.sNodeId ? maNode.get( aTag.sNodeId ) : null;
        if( aTagNode && [ "impl", "proof" ].includes( aTagNode.sType )){
          if( asShownSynthetic.has( aTagNode.id )){ return;}
          asShownSynthetic.add( aTagNode.id );
        }
        const eTagItem = fe( "li", null );
        const sKey = fsTagKey( aSource.sPath, aTag );
        const bCurrent = sSelectedTagKey === sKey
          || ( aTagNode && aTagNode.id === sSelected );
        const eTag = fe( bCurrent ? "span" : "button",
          fsTreeTagDisplay( aTag ), "tag-button" );
        if( bCurrent ){ eTag.tabIndex = -1;}
        else{ eTag.type = "button";}
        eTag.dataset.tagKey = sKey;
        eTag.title = fsTagPreview( aSource, aTag ) || aTag.sToken;
        eTag.setAttribute( "aria-label", aTag.sToken + " in " + aSource.sPath );
        if( bCurrent ){ eTag.setAttribute( "aria-current", "page" );}
        else{
          eTag.addEventListener( "click", ( e ) => fSelectTag( aSource, aTag, {
            bPushHistory: true, bFromTree: true,
            nLeftViewportTop: e.currentTarget.getBoundingClientRect().top
          }));
        }
        eTagItem.appendChild( eTag );
        eParent.appendChild( eTagItem );
      };
      const vaGroup = aSource.vaNavigationGroup || [];
      const fRenderGroups = ( eParent, sParentKey = null ) => {
        const vaChild = vaGroup.filter(( aGroup ) => (
          aGroup.sParentKey === sParentKey
        ));
        vaChild.forEach(( aGroup ) => {
          const eGroupItem = fe( "li", null, "navigation-group" );
          const bCurrentGroup = sCurrentPath === aSource.sPath
            && sSelectedNavigationGroupKey === aGroup.sKey;
          const eGroup = fe( bCurrentGroup ? "span" : "a", aGroup.sName,
            "navigation-group-button" );
          if( !bCurrentGroup ){
            eGroup.href = "#file=" + encodeURIComponent( aSource.sPath )
              + "&line=" + aGroup.nStartLine;
          }
          eGroup.dataset.filePath = aSource.sPath;
          eGroup.dataset.navigationGroup = aGroup.sKey;
          eGroup.setAttribute( "aria-label", "Open " + aGroup.sType + " "
            + aGroup.sName );
          if( bCurrentGroup ){
            eGroup.tabIndex = -1;
            eGroup.setAttribute( "aria-current", "page" );
          }
          else{
            eGroup.addEventListener( "click", ( e ) => {
              e.preventDefault();
              fSelectFile( aSource.sPath, {
                bPushHistory: true, nAnchorLine: aGroup.nStartLine,
                sNavigationGroupKey: aGroup.sKey, bFromTree: true,
                nLeftViewportTop: e.currentTarget.getBoundingClientRect().top
              });
            });
          }
          eGroupItem.appendChild( eGroup );
          const eChildren = fe( "ul", null, "file-tags navigation-group-children" );
          aGroup.vaTag.forEach(( aTag ) => fRenderTag( eChildren, aTag ));
          fRenderGroups( eChildren, aGroup.sKey );
          if( eChildren.childElementCount > 0 ){
            eGroupItem.appendChild( eChildren );
          }
          eParent.appendChild( eGroupItem );
        });
      };
      const eTags = fe( "ul", null );
      eTags.className = "file-tags";
      aSource.vaTag.filter(( aTag ) => !aTag.sNavigationGroupKey)
        .forEach(( aTag ) => fRenderTag( eTags, aTag ));
      fRenderGroups( eTags );
      eItem.appendChild( eTags );
      if( aMotion?.sOpeningPath === aSource.sPath ){
        aMotion.eOpeningTags = eTags;
        aExpandedFileView = {
          sPath: aSource.sPath, eTags: eTags.cloneNode( true )
        };
      }
    }
    else if( aMotion?.sClosingPath === aSource.sPath
      && aMotion.eClosingTags
    ){
      eItem.appendChild( aMotion.eClosingTags );
    }
    eFileTree.appendChild( eItem );
  });
  if( vaFile.length === 0 ){
    eFileTree.appendChild( fe( "li", "No files in this category.", "empty" ));
  }
  if( bFocusInside ){
    const eFocus = sFocusTag
      ? Array.from( eFileTree.querySelectorAll( "[data-tag-key]" ) )
        .find(( eNode ) => eNode.dataset.tagKey === sFocusTag )
      : sFocusNavigationGroup
        ? Array.from( eFileTree.querySelectorAll( "[data-navigation-group]" ) )
          .find(( eNode ) => eNode.dataset.navigationGroup
            === sFocusNavigationGroup )
      : sFocusFile
        ? Array.from( eFileTree.querySelectorAll( "[data-file-path]" ) )
          .find(( eNode ) => eNode.dataset.filePath === sFocusFile )
        : sFocusTab
          ? eFileTabs.querySelector( '[data-kind="' + sFocusTab + '"]' )
          : null;
    eFocus?.focus({ preventScroll: true });
  }
  eLeftPane.scrollTop = nScrollTop;
  if( aMotion ){
    aMotion.eAnchor = Array.from( eFileTree.querySelectorAll( ".file-button" ))
      .find(( eFile ) => eFile.dataset.filePath === aMotion.sOpeningPath ) || null;
  }
};

// @implements s-futoa8@319ac67
// @implements s-pcwu6w@3777760
// @tested-by #t-welhyr
const fAnimateFileTransition = ( aMotion ) => {
  fCancelFileTransition();
  if( aMotion === null ){ return;}
  const nMotionId = nFileMotionId;
  const eClosing = aMotion.eClosingTags;
  const eOpening = aMotion.eOpeningTags;
  const eAnchor = aMotion.eAnchor;
  const nAnchorTop = aMotion.nAnchorTop;
  const fKeepAnchor = () => {
    if( !eAnchor || !Number.isFinite( nAnchorTop )){ return;}
    const nDelta = eAnchor.getBoundingClientRect().top - nAnchorTop;
    if( Math.abs( nDelta ) > 0.1 ){
      eLeftPane.scrollTop = Math.max( 0, eLeftPane.scrollTop + nDelta );
    }
  };
  const fRemoveClosing = () => eClosing?.remove();
  const fResetOpening = () => {
    if( !eOpening ){ return;}
    eOpening.style.removeProperty( "height" );
    eOpening.style.removeProperty( "overflow" );
    eOpening.style.removeProperty( "opacity" );
  };
  const bMotionAllowed = !window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if( !bMotionAllowed || typeof Element.prototype.animate !== "function" ){
    fRemoveClosing();
    fKeepAnchor();
    return;
  }
  const vaAnimation = [];
  if( eClosing ){
    const nHeight = eClosing.getBoundingClientRect().height
      || eClosing.scrollHeight;
    eClosing.style.overflow = "hidden";
    vaAnimation.push( eClosing.animate([
      { height: nHeight + "px", opacity: 1 },
      { height: "0px", opacity: 0 }
    ], { duration: 180, easing: "ease-in", fill: "forwards" }));
    vaFileMotionNodes.push( eClosing );
  }
  if( eOpening ){
    const nHeight = eOpening.scrollHeight
      || eOpening.getBoundingClientRect().height;
    eOpening.style.height = "0px";
    eOpening.style.overflow = "hidden";
    vaAnimation.push( eOpening.animate([
      { height: "0px", opacity: 0 },
      { height: nHeight + "px", opacity: 1 }
    ], { duration: 180, easing: "ease-out", fill: "forwards" }));
    eOpening.classList.add( "file-tags-rolling-down" );
    vaFileMotionNodes.push( eOpening );
  }
  vaFileAnimations = vaAnimation;
  fKeepAnchor();
  const fTrackAnchor = () => {
    if( nMotionId !== nFileMotionId ){ return;}
    fKeepAnchor();
    if( vaAnimation.some(( aAnimation ) => (
      aAnimation.playState !== "finished" && aAnimation.playState !== "idle"
    ))){
      window.requestAnimationFrame( fTrackAnchor );
      return;
    }
    fRemoveClosing();
    fResetOpening();
    eOpening?.classList.remove( "file-tags-rolling-down" );
    vaFileAnimations = [];
    vaFileMotionNodes = [];
    fKeepAnchor();
  };
  if( vaAnimation.length > 0 ){
    window.requestAnimationFrame( fTrackAnchor );
  }
  else{
    fRemoveClosing();
    fKeepAnchor();
  }
};

const fSetHistory = ( aState, aOptions ) => {
  if( aOptions.bFromHistory ){ return;}
  const aCurrent = window.history.state;
  if( aOptions.bPushHistory && aCurrent?.sPath === aState.sPath
    && aCurrent?.sTagKey === aState.sTagKey
    && aCurrent?.sNodeId === aState.sNodeId
    && aCurrent?.sTab === aState.sTab
    && aCurrent?.nAnchorLine === aState.nAnchorLine
    && aCurrent?.sNavigationGroupKey === aState.sNavigationGroupKey
    && JSON.stringify( aCurrent?.vaBreadcrumb || [] )
      === JSON.stringify( aState.vaBreadcrumb || [] )
  ){ return;}
  const sHash = aState.sTagKey
    ? "#tag=" + encodeURIComponent( aState.sTagKey )
    : "#file=" + encodeURIComponent( aState.sPath )
      + ( aState.nAnchorLine ? "&line=" + aState.nAnchorLine : "" );
  if( aOptions.bPushHistory ){
    window.history.pushState( aState, "", sHash );
  }
  else{
    window.history.replaceState( aState, "", sHash );
  }
};

// @implements s-mj7kdq@56dfa72
// @tested-by #t-ovux5z
const fScrollElementToThird = ( ePane, eTarget ) => {
  if( !eTarget || ePane.clientHeight === 0 ){ return;}
  const aPane = ePane.getBoundingClientRect();
  const aTarget = eTarget.getBoundingClientRect();
  ePane.scrollTop = Math.max( 0, ePane.scrollTop + aTarget.top - aPane.top
    - ePane.clientHeight / 3 );
};

// @implements s-46e2n8@39e7a8d
// @tested-by #t-ovux5z
const fPreserveLeftSelectionPosition = ( aOptions ) => {
  if( !Number.isFinite( aOptions.nLeftViewportTop )){ return;}
  let eTarget = null;
  if( sSelectedTagKey !== null ){
    eTarget = Array.from( eFileTree.querySelectorAll( "[data-tag-key]" ))
      .find(( eEntry ) => eEntry.dataset.tagKey === sSelectedTagKey );
  }
  else if( sSelectedNavigationGroupKey !== null ){
    eTarget = Array.from( eFileTree.querySelectorAll(
      "[data-navigation-group]"
    )).find(( eEntry ) => eEntry.dataset.navigationGroup
      === sSelectedNavigationGroupKey );
  }
  else{
    eTarget = eFileTree.querySelector( ".file-button[aria-current='true']" );
  }
  if( !eTarget ){ return;}
  const nTargetTop = eTarget.getBoundingClientRect().top;
  eLeftPane.scrollTop = Math.max( 0, eLeftPane.scrollTop
    + nTargetTop - aOptions.nLeftViewportTop );
};

// @implements s-h4734p@ff80843
// @implements s-9o22fp@7cf17b6
// @implements s-f6hd06@7ed340e
// @implements s-y7h3u2@e248d41
// @implements s-mj7kdq@56dfa72
// @implements s-46e2n8@39e7a8d
// @implements s-4ke08t@ca350c6
// @implements s-futoa8@319ac67
// @implements s-pcwu6w@3777760
// @tested-by #t-c0utsm
// @tested-by #t-qy1vbg
// @tested-by #t-48xluy
// @tested-by #t-irdg8w
// @tested-by #t-ovux5z
// @tested-by #t-ohe6qc
// @tested-by #t-welhyr
const fSelectFile = ( sPath, aOptions = {}) => {
  const aSource = maSource.get( sPath );
  if( aSource === undefined ){ return;}
  const sPreviouslyExpanded = asExpandedFile.values().next().value || null;
  const aMotion = aOptions.bFromTree ? {
    sOpeningPath: sPreviouslyExpanded === sPath ? null : sPath,
    sClosingPath: sPreviouslyExpanded !== sPath ? sPreviouslyExpanded : null,
    nAnchorTop: aOptions.nLeftViewportTop
  } : null;
  const aNode = aOptions.sNodeId ? maNode.get( aOptions.sNodeId ) : null;
  if( aOptions.sTab ){
    sActiveTab = aOptions.sTab;
  }
  else if( aNode ){
    sActiveTab = fsKindForTag( aSource, { sNodeId: aNode.id });
  }
  asExpandedFile.clear();
  asExpandedFile.add( sPath );
  sCurrentPath = sPath;
  sSelectedTagKey = null;
  sSelectedNavigationGroupKey = aOptions.sNavigationGroupKey || null;
  sSelected = aNode?.id || null;
  vaBreadcrumb = aOptions.vaBreadcrumb || ( aNode
    ? vaBreadcrumb.concat( aNode.id )
    : [] );
  if( aNode ){
    fRenderBreadcrumb();
    fRenderContextPath( aNode );
  }
  else{
    document.getElementById( "breadcrumbs" ).hidden = true;
    const eContext = document.getElementById( "context-path" );
    eContext.replaceChildren();
    eContext.hidden = true;
  }
  fSetHistory({
    sPath, sTagKey: null, sNodeId: sSelected, sTab: sActiveTab, vaBreadcrumb,
    nAnchorLine: aOptions.nAnchorLine || null,
    sNavigationGroupKey: sSelectedNavigationGroupKey
  }, aOptions);
  fRenderFileTree( aMotion );
  if( aOptions.bFromTree ){ fPreserveLeftSelectionPosition( aOptions );}
  fAnimateFileTransition( aMotion );
  fShowSource( sPath, null, false, false, aOptions.nAnchorLine || null );
  if( aOptions.bFromTree && !Number.isInteger( aOptions.nAnchorLine )){
    fScrollElementToThird( eSourceView, eSourceFile );
  }
};

// @implements s-mj7kdq@56dfa72
// @implements s-46e2n8@39e7a8d
// @implements s-4ke08t@ca350c6
// @tested-by #t-ovux5z
// @tested-by #t-ohe6qc
const fSelectTag = ( aSource, aTag, aOptions = {}) => {
  fCancelFileTransition();
  const sPath = aSource.sPath;
  const sTagKey = fsTagKey( sPath, aTag );
  const sNodeId = aTag.sNodeId || null;
  sCurrentPath = sPath;
  sSelectedTagKey = sTagKey;
  sSelectedNavigationGroupKey = null;
  sSelected = sNodeId;
  asExpandedFile.clear();
  asExpandedFile.add( sPath );
  sActiveTab = fsKindForTag( aSource, aTag );
  if( sNodeId ){
    vaBreadcrumb = aOptions.vaBreadcrumb
      || vaBreadcrumb.concat( sNodeId );
    const aNode = maNode.get( sNodeId );
    if( aNode ){ fRenderContextPath( aNode );}
  }
  else{
    vaBreadcrumb = [];
    const eContext = document.getElementById( "context-path" );
    eContext.replaceChildren();
    eContext.hidden = true;
  }
  fRenderBreadcrumb();
  fSetHistory({ sPath, sTagKey, sNodeId, sTab: sActiveTab, vaBreadcrumb,
    sNavigationGroupKey: null }, aOptions);
  fRenderFileTree();
  if( aOptions.bFromTree ){ fPreserveLeftSelectionPosition( aOptions );}
  if( aOptions.bFromSource ){
    const eSelectedTag = Array.from(
      eFileTree.querySelectorAll( "[data-tag-key]" )
    ).find(( eTag ) => eTag.dataset.tagKey === sTagKey );
    eSelectedTag?.focus({ preventScroll: true });
  }
  fShowTagSnippet( sPath, aTag );
  if( aOptions.bFromTree ){
    fScrollElementToThird( eSourceView, eSourceFile );
  }
};

const fsClipPreview = ( sText ) => {
  const vsLine = sText.split( "\\n" );
  let sPreview = vsLine.slice( 0, 12 ).join( "\\n" );
  let bTruncated = vsLine.length > 12;
  if( sPreview.length > 400 ){
    sPreview = sPreview.slice( 0, 400 );
    bTruncated = true;
  }
  return sPreview === "" ? "" : bTruncated ? sPreview + "…" : sPreview;
};

function fSelectNode( sId, aOptions = {}){
  const aNode = maNode.get( sId );
  if( aNode === undefined ){ return;}
  const aSource = Array.from( maSource.values()).find(( aFile ) => (
    aFile.vaTag.some(( aTag ) => aTag.sNodeId === sId )
  ));
  const aTag = aSource?.vaTag.find(( aEntry ) => aEntry.sNodeId === sId );
  if( aSource && aTag ){
    fSelectTag( aSource, aTag, aOptions );
    return;
  }
  const sPath = aNode.sSourcePath || aNode.sPath;
  if( typeof sPath === "string" && maSource.has( sPath ) ){
    const vaBreadcrumbNext = aOptions.vaBreadcrumb || (
      vaBreadcrumb[ vaBreadcrumb.length - 1 ] === sId
        ? vaBreadcrumb
        : vaBreadcrumb.concat( sId )
    );
    fSelectFile( sPath, {
      ...aOptions,
      sNodeId: sId,
      vaBreadcrumb: vaBreadcrumbNext
    });
  }
}

window.addEventListener( "popstate", ( e ) => {
  if( e.state?.sPath && maSource.has( e.state.sPath )){
    sActiveTab = e.state.sTab || maSource.get( e.state.sPath ).vaKind[ 0 ] || "c";
    if( e.state.sTagKey ){
      const aSource = maSource.get( e.state.sPath );
      const aTag = aSource.vaTag.find(( aEntry ) => (
        fsTagKey( aSource.sPath, aEntry ) === e.state.sTagKey
      ));
      if( aTag ){
        fSelectTag( aSource, aTag, {
          bFromHistory: true,
          vaBreadcrumb: e.state.vaBreadcrumb
        });
      }
    }
    else{
      fSelectFile( e.state.sPath, {
        bFromHistory: true,
        sNodeId: e.state.sNodeId || null,
        sTab: e.state.sTab,
        nAnchorLine: e.state.nAnchorLine || null,
        sNavigationGroupKey: e.state.sNavigationGroupKey || null,
        vaBreadcrumb: e.state.vaBreadcrumb || []
      });
    }
  }
});

// @implements s-y7h3u2@e248d41
// @implements s-mj7kdq@56dfa72
// @tested-by #t-48xluy
// @tested-by #t-irdg8w
// @tested-by #t-ovux5z
const fScrollToSourceLine = ( aSource, nAnchorLine ) => {
  if( /\.(?:md|markdown)$/i.test( aSource.sPath )){
    ( aSource.vaNavigationGroup || []).filter(( aGroup ) => (
      aGroup.sType === "heading"
    )).forEach(( aGroup, nIndex ) => {
      const eHeading = eSourceFile.querySelectorAll(
        "h1,h2,h3,h4,h5,h6"
      )[ nIndex ];
      if( eHeading ){ eHeading.dataset.sourceLine = aGroup.nStartLine;}
    });
  }
  fScrollElementToThird( eSourceView, eSourceFile.querySelector(
    '[data-source-line="' + nAnchorLine + '"]'
  ));
};

// @implements s-xqmdu3@a942669
// @implements s-f6hd06@7ed340e
// @implements s-77jgxd@162ac6c
// @tested-by #t-c0utsm
// @tested-by #t-qy1vbg
// @tested-by #t-93zh4n
function fShowSource(
  sPath, sFocusTagKey = null, bScrollToTag = false, bFocusTag = false,
  nAnchorLine = null
){
  const aSource = maSource.get( sPath );
  if( aSource === undefined ){ return;}
  eSourceTitle.textContent = sPath;
  eSourceLocation.hidden = true;
  eSourceLocation.replaceChildren();
  eSourceEmpty.hidden = true;
  eNodeRelations.hidden = true;
  eNodeRelationsList.replaceChildren();
  eSourceFile.hidden = false;
  eSourceFile.replaceChildren();
  const sExtension = sPath.slice( sPath.lastIndexOf( "." ) + 1 ).toLowerCase();
  const sLanguage = fLanguageForSnippet( sPath );
  if( sExtension === "md" || sExtension === "markdown" ){
    fRenderFullMarkdownSource( eSourceFile, aSource );
  }
  else if( sLanguage !== null ){
    fRenderFullCodeSource( eSourceFile, aSource, sLanguage );
  }
  else{
    fRenderFullPlainSource( eSourceFile, aSource );
  }
  fLinkifySourceReferences( eSourceFile );
  if( bScrollToTag && sFocusTagKey !== null ){
    const eAnchor = Array.from( eSourceFile.querySelectorAll( "[data-tag-key]" ) )
      .find(( eEntry ) => eEntry.dataset.tagKey === sFocusTagKey );
    if( bFocusTag ){ eAnchor?.focus({ preventScroll: true });}
    eAnchor?.scrollIntoView?.({ block: "nearest" });
  }
  else if( Number.isInteger( nAnchorLine )){
    fScrollToSourceLine( aSource, nAnchorLine );
  }
}

// @implements s-paybrj@253689b
// @implements s-1uk931@9a08eb7
// @tested-by #t-p35gr6
function fSourceTagControl( aSource, aTag, nIndex ){
  const sPath = aSource.sPath;
  const sTagKey = fsTagKey( sPath, aTag );
  const bCurrent = sTagKey === sSelectedTagKey;
  const eTag = fe( "span", null,
    "source-tag" + ( bCurrent ? " source-tag-current" : "" ));
  eTag.dataset.tagKey = sTagKey;
  eTag.title = fsTagPreview( aSource, aTag ) || aTag.sToken;
  eTag.tabIndex = -1;
  if( bCurrent ){ eTag.classList.add( "source-tag-selected" );}
  if( bCurrent ){ eTag.setAttribute( "aria-current", "page" );}
  fAppendTaggedText( eTag, aTag.sToken, aSource, aTag, nIndex, bCurrent );
  const eFragment = document.createDocumentFragment();
  eFragment.appendChild( eTag );
  const eAnchor = fe( "span", null );
  eAnchor.id = "source-snippet-" + nIndex;
  eAnchor.dataset.tagKey = sTagKey;
  eAnchor.tabIndex = -1;
  eFragment.appendChild( eAnchor );
  return eFragment;
}

function fRenderFullPlainSource( eParent, aSource ){
  eParent.className = "source-plain";
  let nAt = 0;
  aSource.vaTag.forEach(( aTag, nIndex ) => {
    if(( aTag.bVirtual && !aTag.bPseudo ) || aTag.nStart < nAt
      || aTag.nEnd > aSource.sText.length
    ){ return;}
    if( aTag.bPseudo ){
      eParent.appendChild( document.createTextNode(
        aSource.sText.slice( nAt, aTag.nStart )
      ));
      eParent.appendChild( fSourceTagControl( aSource, aTag, nIndex ));
      eParent.appendChild( document.createTextNode( "\\n" ));
      nAt = aTag.nStart;
      return;
    }
    eParent.appendChild( document.createTextNode(
      aSource.sText.slice( nAt, aTag.nStart )
    ));
    if( aTag.bVirtual ){
      nAt = aTag.nEnd;
      return;
    }
    eParent.appendChild( fSourceTagControl( aSource, aTag, nIndex ));
    nAt = aTag.nEnd;
  });
  eParent.appendChild( document.createTextNode( aSource.sText.slice( nAt )));
}

function fRenderFullCodeSource( eParent, aSource, sLanguage ){
  eParent.className = "code-snippet";
  const ePre = fe( "pre", null, "source-code" );
  const eCode = fe( "code", null, "language-" + sLanguage );
  const fAppendSourceRange = ( nStart, nEnd ) => {
    const nLine = aSource.sText.slice( 0, nStart ).split( "\\n" ).length;
    fAppendHighlightedCode( eCode, aSource.sText.slice( nStart, nEnd ),
      sLanguage, nLine );
  };
  let nAt = 0;
  aSource.vaTag.forEach(( aTag, nIndex ) => {
    if(( aTag.bVirtual && !aTag.bPseudo ) || aTag.nStart < nAt
      || aTag.nEnd > aSource.sText.length
    ){ return;}
    if( aTag.bPseudo ){
      fAppendHighlightedCode(
        eCode, aSource.sText.slice( nAt, aTag.nStart ), sLanguage
      );
      eCode.appendChild( fSourceTagControl( aSource, aTag, nIndex ));
      eCode.appendChild( document.createTextNode( "\\n" ));
      nAt = aTag.nStart;
      return;
    }
    fAppendSourceRange( nAt, aTag.nStart );
    eCode.appendChild( fSourceTagControl( aSource, aTag, nIndex ));
    nAt = aTag.nEnd;
  });
  fAppendSourceRange( nAt, aSource.sText.length );
  ePre.appendChild( eCode );
  eParent.appendChild( ePre );
}

function fRenderFullMarkdownSource( eParent, aSource ){
  eParent.className = "markdown-snippet";
  const vaTag = aSource.vaTag.map(( aTag, nIndex ) => ({ aTag, nIndex }))
    .filter(( aEntry ) => !aEntry.aTag.bVirtual || aEntry.aTag.bPseudo);
  let sMarkdown = "";
  let nAt = 0;
  vaTag.forEach(({ aTag }, nIndex ) => {
    if( aTag.nStart < nAt || aTag.nEnd > aSource.sText.length ){ return;}
    if( aTag.bPseudo ){
      const sBetween = aSource.sText.slice( nAt, aTag.nStart );
      sMarkdown += sBetween + "ZZCONCORDTAG" + nIndex + "ZZ\\n";
      nAt = aTag.nStart;
      return;
    }
    sMarkdown += aSource.sText.slice( nAt, aTag.nStart )
      + "ZZCONCORDTAG" + nIndex + "ZZ";
    nAt = aTag.nEnd;
  });
  sMarkdown += aSource.sText.slice( nAt );
  fRenderMarkdownSnippet( eParent, sMarkdown );
  const aWalker = document.createTreeWalker( eParent, NodeFilter.SHOW_TEXT );
  const vaText = [];
  while( aWalker.nextNode()){ vaText.push( aWalker.currentNode );}
  vaText.forEach(( eText ) => {
    const rTag = /ZZCONCORDTAG(\\d+)ZZ/g;
    const sText = eText.textContent;
    let nTextAt = 0;
    let aMatch;
    if( !rTag.test( sText )){
      rTag.lastIndex = 0;
      return;
    }
    rTag.lastIndex = 0;
    const eFragment = document.createDocumentFragment();
    while(( aMatch = rTag.exec( sText )) !== null ){
      eFragment.appendChild( document.createTextNode(
        sText.slice( nTextAt, aMatch.index )
      ));
      const aEntry = vaTag[ Number( aMatch[ 1 ] ) ];
      if( aEntry ){
        eFragment.appendChild( fSourceTagControl(
          aSource, aEntry.aTag, aEntry.nIndex
        ));
      }
      nTextAt = aMatch.index + aMatch[ 0 ].length;
    }
    eFragment.appendChild( document.createTextNode( sText.slice( nTextAt )));
    eText.parentNode.replaceChild( eFragment, eText );
  });
}

// @implements s-paybrj@253689b
// @implements s-1uk931@9a08eb7
// @tested-by #t-p35gr6
function fAppendTaggedText( eParent, sText, aSource, aTag, nIndex, bCurrent ){
  const rTag = /(?:^|[^A-Za-z0-9_])((?:#)?(?:im|pf|tu|m|s|g|i|p|t|c)-[a-z0-9]+(?:@[a-f0-9]{7})?)/g;
  let nAt = 0;
  let aMatch;
  while(( aMatch = rTag.exec( sText )) !== null ){
    const nStart = aMatch.index + aMatch[ 0 ].length - aMatch[ 1 ].length;
    fAppendSourceSnippetPart( eParent, sText.slice( nAt, nStart ),
      aSource, aTag, nIndex, bCurrent );
    const sToken = aMatch[ 1 ];
    const sNodeId = fsNodeIdForArtifactReference( sToken );
    const bCurrentReference = bCurrent && sNodeId !== null
      && sNodeId === aTag.sNodeId;
    if( sNodeId !== null && !bCurrentReference ){
      const eLink = fe( "a", sToken, "tag source-reference-tag" );
      eLink.href = "#node=" + encodeURIComponent( sNodeId );
      eLink.dataset.nodeId = sNodeId;
      eLink.setAttribute( "aria-label", "Open " + sToken );
      eLink.addEventListener( "click", ( e ) => {
        e.preventDefault();
        fSelectNode( sNodeId, { bPushHistory: true });
      });
      eParent.appendChild( eLink );
    }
    else{
      const eLabel = fe( "span", sToken, "tag" );
      if( bCurrentReference ){
        eLabel.setAttribute( "aria-current", "page" );
      }
      eParent.appendChild( eLabel );
    }
    nAt = nStart + sToken.length;
  }
  fAppendSourceSnippetPart( eParent, sText.slice( nAt ),
    aSource, aTag, nIndex, bCurrent );
}

const fsNodeIdForArtifactReference = ( sToken ) => {
  const sReference = sToken.replace( /^#/, "" ).split( "@", 1 )[ 0 ];
  const vsPart = /^(im|pf|tu|m|s|g|i|t|p|c)-/.exec( sReference );
  if( vsPart === null ){ return null;}
  const sPrefix = vsPart[ 1 ];
  const sType = {
    im: "impl", pf: "proof", tu: "tu", m: "m", s: "s", g: "g",
    i: "i", t: "tu", p: "proof", c: "c"
  }[ sPrefix ];
  const sKey = [ "im", "pf" ].includes( sPrefix )
    ? "#" + sReference : sReference;
  const sNodeId = sType + ":" + sKey;
  return maNode.has( sNodeId ) ? sNodeId : null;
};

// @implements s-paybrj@253689b
// @implements s-1uk931@9a08eb7
// @tested-by #t-p35gr6
function fLinkifySourceReferences( eSource ){
  const aWalker = document.createTreeWalker( eSource, NodeFilter.SHOW_TEXT );
  const vaText = [];
  while( aWalker.nextNode()){ vaText.push( aWalker.currentNode );}
  vaText.forEach(( eText ) => {
    if( eText.parentElement?.closest( "a, .source-tag" )){ return;}
    const sText = eText.textContent;
    const rTag = /(?:^|[^A-Za-z0-9_])((?:#)?(?:im|pf|tu|m|s|g|i|p|t|c)-[a-z0-9]+(?:@[a-f0-9]{7})?)/g;
    const eFragment = document.createDocumentFragment();
    let nAt = 0;
    let bChanged = false;
    let aMatch;
    while(( aMatch = rTag.exec( sText )) !== null ){
      const sToken = aMatch[ 1 ];
      const nStart = aMatch.index + aMatch[ 0 ].length - sToken.length;
      const sNodeId = fsNodeIdForArtifactReference( sToken );
      if( sNodeId === null ){
        continue;
      }
      bChanged = true;
      eFragment.appendChild( document.createTextNode(
        sText.slice( nAt, nStart )
      ));
      if( sNodeId === sSelected ){
        const eLabel = fe( "span", sToken, "tag source-reference-tag" );
        eLabel.setAttribute( "aria-current", "page" );
        eFragment.appendChild( eLabel );
      }
      else{
        const eLink = fe( "a", sToken, "tag source-reference-tag" );
        eLink.href = "#node=" + encodeURIComponent( sNodeId );
        eLink.dataset.nodeId = sNodeId;
        eLink.setAttribute( "aria-label", "Open " + sToken );
        eLink.addEventListener( "click", ( e ) => {
          e.preventDefault();
          fSelectNode( sNodeId, { bPushHistory: true });
        });
        eFragment.appendChild( eLink );
      }
      nAt = nStart + sToken.length;
    }
    if( bChanged ){
      eFragment.appendChild( document.createTextNode( sText.slice( nAt )));
      eText.parentNode.replaceChild( eFragment, eText );
    }
  });
}

const fAppendSourceSnippetPart = (
  eParent, sText, aSource, aTag, nIndex, bCurrent
) => {
  if( sText === "" ){ return;}
  if( bCurrent ){
    eParent.appendChild( document.createTextNode( sText ));
    return;
  }
  const eLink = fe( "a", sText, "source-tag-local" );
  eLink.href = "#source-snippet-" + nIndex;
  eLink.setAttribute( "aria-label", "View source snippet for " + aTag.sToken );
  eLink.addEventListener( "click", ( e ) => {
    e.preventDefault();
    fSelectTag( aSource, aTag, { bPushHistory: true, bFromSource: true });
  });
  eParent.appendChild( eLink );
};

// @implements s-hl3adp@f21acde
// @implements s-77jgxd@162ac6c
// @tested-by #t-93zh4n
function fLanguageForSnippet( sPath ){
  const nDot = sPath.lastIndexOf( "." );
  if( nDot < 0 ){ return null;}
  const sExtension = sPath.slice( nDot + 1 ).toLowerCase();
  const maLanguage = {
    js: "javascript", cjs: "javascript", mjs: "javascript", jsx: "javascript",
    javascript: "javascript",
    ts: "typescript", cts: "typescript", mts: "typescript", tsx: "typescript",
    typescript: "typescript", css: "css", html: "html", htm: "html",
    rs: "rust", rust: "rust", sh: "bash", bash: "bash", shell: "bash"
  };
  return maLanguage[ sExtension ] || null;
}

function fAppendInlineMarkdown( eParent, sText ){
  const fAppendText = ( sValue ) => eParent.appendChild(
    document.createTextNode( sValue )
  );
  const fFindClosing = ( sDelimiter, nStart ) => (
    sText.indexOf( sDelimiter, nStart + sDelimiter.length )
  );
  let nAt = 0;
  let nPlain = 0;
  while( nAt < sText.length ){
    let sDelimiter = null;
    let sTag = null;
    if( sText.startsWith( "**", nAt )){ sDelimiter = "**"; sTag = "strong";}
    else if( sText.startsWith( "__", nAt )){ sDelimiter = "__"; sTag = "strong";}
    else if( sText.startsWith( String.fromCharCode( 96 ), nAt )){
      sDelimiter = String.fromCharCode( 96 ); sTag = "code";
    }
    else if( sText[ nAt ] === "*" ){ sDelimiter = "*"; sTag = "em";}
    else if( sText[ nAt ] === "_" ){ sDelimiter = "_"; sTag = "em";}
    if( sDelimiter !== null ){
      const nClose = fFindClosing( sDelimiter, nAt );
      if( nClose > nAt + sDelimiter.length ){
        fAppendText( sText.slice( nPlain, nAt ));
        eParent.appendChild( fe(
          sTag, sText.slice( nAt + sDelimiter.length, nClose ),
          sTag === "code" ? "markdown-inline-code" : ""
        ));
        nAt = nClose + sDelimiter.length;
        nPlain = nAt;
        continue;
      }
    }
    if( sText[ nAt ] === "[" ){
      const nLabelEnd = sText.indexOf( "](", nAt + 1 );
      const nHrefEnd = nLabelEnd < 0 ? -1 : sText.indexOf( ")", nLabelEnd + 2 );
      if( nLabelEnd > nAt && nHrefEnd > nLabelEnd ){
        const sHref = sText.slice( nLabelEnd + 2, nHrefEnd ).trim();
        const sHrefLower = sHref.toLowerCase();
        if( sHrefLower.startsWith( "https://" )
          || sHrefLower.startsWith( "http://" )
          || sHrefLower.startsWith( "mailto:" ) || sHref.startsWith( "#" )
        ){
          fAppendText( sText.slice( nPlain, nAt ));
          const eLink = fe( "a", sText.slice( nAt + 1, nLabelEnd ));
          eLink.href = sHref;
          if( sHrefLower.startsWith( "https://" )
            || sHrefLower.startsWith( "http://" )
          ){
            eLink.target = "_blank";
            eLink.rel = "noopener noreferrer";
          }
          eParent.appendChild( eLink );
          nAt = nHrefEnd + 1;
          nPlain = nAt;
          continue;
        }
      }
    }
    nAt++;
  }
  fAppendText( sText.slice( nPlain ));
}

function fMarkdownHeading( sLine ){
  let nAt = 0;
  while( sLine[ nAt ] === "#" && nAt < 6 ){ nAt++;}
  return nAt > 0 && ( sLine[ nAt ] === " " || sLine[ nAt ] === "\\t" )
    ? nAt : 0;
}

// @implements s-87u29g@cced9c4
// @tested-by #t-93zh4n
function fMarkdownListItem( sLine ){
  let nAt = 0;
  while( sLine[ nAt ] === " " ){ nAt++;}
  if( [ "-", "+", "*" ].includes( sLine[ nAt ] )
    && ( sLine[ nAt + 1 ] === " " || sLine[ nAt + 1 ] === "\\t" )
  ){
    return { sType: "ul", nIndent: nAt, nContent: nAt + 2 };
  }
  let nDigits = nAt;
  while( sLine[ nDigits ] >= "0" && sLine[ nDigits ] <= "9" ){ nDigits++;}
  if( nDigits > nAt && sLine[ nDigits ] === "."
    && ( sLine[ nDigits + 1 ] === " " || sLine[ nDigits + 1 ] === "\\t" )
  ){
    return { sType: "ol", nIndent: nAt, nContent: nDigits + 2 };
  }
  return null;
}

function faMarkdownFence( sLine ){
  const sTrimmed = sLine.trimStart();
  const cMarker = sTrimmed.charCodeAt( 0 ) === 96 ? 96
    : sTrimmed[ 0 ] === "~" ? 126 : 0;
  if( cMarker === 0 ){ return null;}
  let nLength = 0;
  while( sTrimmed.charCodeAt( nLength ) === cMarker ){ nLength++;}
  if( nLength < 3 ){ return null;}
  return {
    sMarker: String.fromCharCode( cMarker ),
    nLength,
    sLanguage: sTrimmed.slice( nLength ).trim().split( /\\s+/ )[ 0 ] || ""
  };
}

const fbMarkdownTagLine = ( sLine ) => /^\\s*ZZCONCORDTAG\\d+ZZ\\s*$/.test( sLine );

function fbMarkdownBlockStart( sLine ){
  const sTrimmed = sLine.trimStart();
  return fbMarkdownTagLine( sLine )
    || fMarkdownHeading( sTrimmed ) > 0
    || sTrimmed.startsWith( ">" )
    || faMarkdownFence( sLine ) !== null
    || fMarkdownListItem( sLine ) !== null;
}

// @implements s-87u29g@cced9c4
// @implements s-e0cgqs@842c695
// @tested-by #t-ybn0le
// @tested-by #t-93zh4n
function fRenderMarkdownSnippet( eParent, sText ){
  eParent.className = "markdown-snippet";
  const vaLine = sText.split( "\\n" );
  let nLine = 0;
  while( nLine < vaLine.length ){
    if( vaLine[ nLine ].trim() === "" ){ nLine++; continue;}
    if( fbMarkdownTagLine( vaLine[ nLine ] )){
      const eTagLine = fe( "p", null, "markdown-tag-line" );
      fAppendInlineMarkdown( eTagLine, vaLine[ nLine ].trim());
      eParent.appendChild( eTagLine );
      nLine++;
      continue;
    }
    const aFence = faMarkdownFence( vaLine[ nLine ] );
    if( aFence !== null ){
      nLine++;
      const vaCode = [];
      while( nLine < vaLine.length ){
        const sCandidate = vaLine[ nLine ].trimStart();
        let nCloseLength = 0;
        while( sCandidate[ nCloseLength ] === aFence.sMarker ){
          nCloseLength++;
        }
        if( nCloseLength >= aFence.nLength
          && sCandidate.slice( nCloseLength ).trim() === ""
        ){
          nLine++;
          break;
        }
        vaCode.push( vaLine[ nLine++ ] );
      }
      const ePre = fe( "pre", null, "source-code" );
      const eCode = fe( "code", null );
      const sLanguage = aFence.sLanguage === ""
        ? null : fLanguageForSnippet( "source." + aFence.sLanguage );
      if( sLanguage === null ){
        eCode.textContent = vaCode.join( "\\n" );
      }
      else{
        eCode.className = "language-" + sLanguage;
        fAppendHighlightedCode( eCode, vaCode.join( "\\n" ), sLanguage );
      }
      ePre.appendChild( eCode );
      eParent.appendChild( ePre );
      continue;
    }
    const nHeading = fMarkdownHeading( vaLine[ nLine ].trimStart() );
    if( nHeading > 0 ){
      const sTrimmed = vaLine[ nLine ].trimStart();
      const eHeading = fe( "h" + nHeading, null );
      fAppendInlineMarkdown( eHeading, sTrimmed.slice( nHeading ).trim() );
      eParent.appendChild( eHeading );
      nLine++;
      continue;
    }
    if( vaLine[ nLine ].trimStart().startsWith( ">" )){
      const eQuote = fe( "blockquote", null );
      while( nLine < vaLine.length && vaLine[ nLine ].trimStart().startsWith( ">" )){
        const sQuote = vaLine[ nLine ].trimStart().slice( 1 ).replace( /^ /, "" );
        const eParagraph = fe( "p", null );
        fAppendInlineMarkdown( eParagraph, sQuote );
        eQuote.appendChild( eParagraph );
        nLine++;
      }
      eParent.appendChild( eQuote );
      continue;
    }
    const aListItem = fMarkdownListItem( vaLine[ nLine ] );
    if( aListItem !== null ){
      const eList = fe( aListItem.sType, null );
      while( nLine < vaLine.length ){
        const aNextItem = fMarkdownListItem( vaLine[ nLine ] );
        if( aNextItem === null || aNextItem.sType !== aListItem.sType
          || aNextItem.nIndent !== aListItem.nIndent
        ){ break;}
        const eItem = fe( "li", null );
        const vsItem = [ vaLine[ nLine ].slice( aNextItem.nContent ).trim() ];
        nLine++;
        while( nLine < vaLine.length && vaLine[ nLine ].trim() !== "" ){
          if( fbMarkdownTagLine( vaLine[ nLine ] )){ break;}
          if( fMarkdownListItem( vaLine[ nLine ] ) !== null ){ break;}
          let nIndent = 0;
          while( vaLine[ nLine ][ nIndent ] === " " ){ nIndent++;}
          if( nIndent < aNextItem.nContent ){ break;}
          vsItem.push( vaLine[ nLine ].slice( aNextItem.nContent ).trim());
          nLine++;
        }
        fAppendInlineMarkdown( eItem, vsItem.join( " " ));
        eList.appendChild( eItem );
      }
      eParent.appendChild( eList );
      continue;
    }
    const vaParagraph = [];
    while( nLine < vaLine.length && vaLine[ nLine ].trim() !== ""
      && !fbMarkdownBlockStart( vaLine[ nLine ] )
    ){
      vaParagraph.push( vaLine[ nLine ].trim() );
      nLine++;
    }
    if( vaParagraph.length === 0 ){
      vaParagraph.push( vaLine[ nLine ].trim() );
      nLine++;
    }
    const eParagraph = fe( "p", null );
    fAppendInlineMarkdown( eParagraph, vaParagraph.join( " " ));
    eParent.appendChild( eParagraph );
  }
}

function fAppendHighlightedCode( eCode, sText, sLanguage, nStartLine = null ){
  const asKeywords = {
    javascript: "async await break case catch class const continue debugger default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while with yield true false null undefined",
    typescript: "abstract any as asserts async await boolean break case catch class const continue declare default delete do else enum export extends finally for from function if implements import in infer instanceof interface is keyOf let module namespace never new number object of package private protected public readonly require return set static string super switch symbol this throw try type typeof undefined unique unknown var void while with yield true false null",
    css: "@media @supports important inherit initial unset auto none block inline flex grid absolute relative fixed sticky",
    rust: "as async await break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while",
    bash: "case do done elif else esac fi for function if in local readonly select then time until while export return shift set unset",
    html: ""
  };
  const asKeyword = new Set(( asKeywords[ sLanguage ] || "" ).split( " " ));
  const fIdentifier = ( sChar ) => ( sChar >= "a" && sChar <= "z" )
    || ( sChar >= "A" && sChar <= "Z" ) || sChar === "_" || sChar === "$";
  const fDigit = ( sChar ) => sChar >= "0" && sChar <= "9";
  let nLine = nStartLine;
  const fAppendLineAnchor = () => {
    if( nLine === null ){ return;}
    const eAnchor = fe( "span", null, "source-line-anchor" );
    eAnchor.dataset.sourceLine = String( nLine++ );
    eCode.appendChild( eAnchor );
  };
  const fAppendText = ( sPart, sClass = "" ) => {
    const vaPart = sPart.split( "\\n" );
    vaPart.forEach(( sLine, nIndex ) => {
      if( nIndex > 0 ){
        eCode.appendChild( document.createTextNode( "\\n" ));
        fAppendLineAnchor();
      }
      if( sLine !== "" ){
        eCode.appendChild( sClass === ""
          ? document.createTextNode( sLine ) : fe( "span", sLine, sClass ));
      }
    });
  };
  fAppendLineAnchor();
  const fAppendToken = ( sClass, sToken ) => fAppendText( sToken, sClass );
  let nAt = 0;
  let nPlain = 0;
  while( nAt < sText.length ){
    let nEnd = nAt;
    let sClass = "";
    if( sLanguage === "html" && sText.startsWith( "<!--", nAt )){
      const nClose = sText.indexOf( "-->", nAt + 4 );
      nEnd = nClose < 0 ? sText.length : nClose + 3;
      sClass = "token-comment";
    }
    else if( sLanguage === "html" && sText[ nAt ] === "<"
      && ( sText[ nAt + 1 ] === "/" || fIdentifier( sText[ nAt + 1 ] ))
    ){
      const nClose = sText.indexOf( ">", nAt + 1 );
      nEnd = nClose < 0 ? sText.length : nClose + 1;
      sClass = "token-markup";
    }
    else if(( sText.startsWith( "/*", nAt )
        || sText.startsWith( "//", nAt )
        || ( sLanguage === "bash" && sText[ nAt ] === "#" ))
    ){
      const nNewline = sText.indexOf( "\\n", nAt );
      const nCommentEnd = sText.startsWith( "/*", nAt )
        ? sText.indexOf( "*/", nAt + 2 ) : -1;
      nEnd = nCommentEnd >= 0 && ( nNewline < 0 || nCommentEnd < nNewline )
        ? nCommentEnd + 2 : ( nNewline < 0 ? sText.length : nNewline );
      sClass = "token-comment";
    }
    else if( sText[ nAt ] === "\\\"" || sText[ nAt ] === "'"
      || ( sLanguage === "javascript" && sText.charCodeAt( nAt ) === 96 )
      || ( sLanguage === "typescript" && sText.charCodeAt( nAt ) === 96 )
    ){
      const sQuote = sText[ nAt ];
      nEnd = nAt + 1;
      while( nEnd < sText.length ){
        if( sText[ nEnd ] === "\\\\" ){ nEnd += 2; continue;}
        if( sText[ nEnd ] === sQuote ){ nEnd++; break;}
        nEnd++;
      }
      sClass = "token-string";
    }
    else if( fDigit( sText[ nAt ] )){
      nEnd++;
      while( nEnd < sText.length
        && ( fDigit( sText[ nEnd ] ) || sText[ nEnd ] === "." )
      ){ nEnd++;}
      sClass = "token-number";
    }
    else if( fIdentifier( sText[ nAt ] )){
      nEnd++;
      while( nEnd < sText.length
        && ( fIdentifier( sText[ nEnd ] ) || fDigit( sText[ nEnd ] ))
      ){ nEnd++;}
      if( asKeyword.has( sText.slice( nAt, nEnd ))) sClass = "token-keyword";
    }
    if( nEnd > nAt && sClass !== "" ){
      fAppendText( sText.slice( nPlain, nAt ));
      fAppendToken( sClass, sText.slice( nAt, nEnd ));
      nAt = nEnd;
      nPlain = nAt;
    }
    else{ nAt++;}
  }
  fAppendText( sText.slice( nPlain ));
}

function fRenderCodeSnippet( eParent, sText, sLanguage ){
  eParent.className = "code-snippet";
  const ePre = fe( "pre", null, "source-code" );
  const eCode = fe( "code", null, "language-" + sLanguage );
  fAppendHighlightedCode( eCode, sText, sLanguage );
  ePre.appendChild( eCode );
  eParent.appendChild( ePre );
}

function fRenderSelectedSnippet( sPath, sText, eParent = eSourceFile ){
  const sExtension = sPath.slice( sPath.lastIndexOf( "." ) + 1 ).toLowerCase();
  if( sExtension === "md" || sExtension === "markdown" ){
    fRenderMarkdownSnippet( eParent, sText );
    return;
  }
  const sLanguage = fLanguageForSnippet( sPath );
  if( sLanguage === null ){
    eParent.className = "source-plain";
    eParent.appendChild( document.createTextNode( sText ));
    return;
  }
  fRenderCodeSnippet( eParent, sText, sLanguage );
}

function fShowTagSnippet( sPath, aTag ){
  const aSource = maSource.get( sPath );
  if( aSource === undefined ){ return;}
  const nStart = aTag.nSnippetStart ?? aTag.nEnd;
  const nEnd = aTag.nSnippetEnd ?? aSource.sText.length;
  const eFileLink = fe( "a", sPath );
  eFileLink.href = "#file=" + encodeURIComponent( sPath );
  eFileLink.setAttribute( "aria-label", "Open full source file " + sPath );
  eFileLink.addEventListener( "click", ( e ) => {
    e.preventDefault();
    fSelectFile( sPath, {
      bPushHistory: true,
      sNodeId: aTag.sNodeId || undefined,
      vaBreadcrumb: aTag.sNodeId ? vaBreadcrumb.slice() : []
    });
  });
  const nStartLine = aSource.sText.slice( 0, nStart ).split( "\\n" ).length;
  let nEndLine = aSource.sText.slice( 0, nEnd ).split( "\\n" ).length;
  if( nEnd > 0 && aSource.sText[ nEnd - 1 ] === "\\n" ){ nEndLine--;}
  nEndLine = Math.max( nStartLine, nEndLine );
  const sLineRange = nStartLine === nEndLine
    ? "L" + nStartLine : "L" + nStartLine + "-L" + nEndLine;
  const eLineLink = fe( "a", sLineRange );
  eLineLink.href = "#tag=" + encodeURIComponent( fsTagKey( sPath, aTag ));
  eLineLink.setAttribute( "aria-label", "Current source lines " + sLineRange );
  eLineLink.addEventListener( "click", ( e ) => {
    e.preventDefault();
    fSelectTag( aSource, aTag, { bPushHistory: true });
  });
  eSourceTitle.textContent = fsTreeTagDisplay( aTag );
  eSourceLocation.replaceChildren( eFileLink, document.createTextNode( " · " ), eLineLink );
  eSourceLocation.hidden = false;
  eSourceEmpty.hidden = true;
  eSourceFile.hidden = false;
  eSourceFile.replaceChildren();
  fRenderSelectedSnippet( sPath, aTag.sSnippetText
    ?? aSource.sText.slice( nStart, nEnd ).trim());
  fRenderTagRelationships( aTag.sNodeId );
}

const asRelationLabel = {
  "superseded by": [ "superseded by", "supersedes" ],
  "derived from": [ "derived-from", "derived-by" ],
  includes: [ "includes", "included-by" ],
  proves: [ "proof-of", "proved-by" ],
  guards: [ "guards", "guarded-by" ],
  implements: [ "implemented-from", "implemented-by" ],
  "tested by": [ "tested-by", "tests" ],
  checks: [ "checks", "checked-by" ],
  follows: [ "follows", "followed-by" ]
};

function fRenderTagRelationships( sSelectedId ){
  eNodeRelations.hidden = true;
  eNodeRelationsList.replaceChildren();
  const aSelected = maNode.get( sSelectedId );
  if( aSelected === undefined ){ return;}
  const vaRelationship = aGraph.vaEdge.flatMap(( aEdge ) => {
    if( aEdge.sFrom === sSelectedId ){
      return [{ sNodeId: aEdge.sTo, sRelation: aEdge.sRelation, bIncoming: false }];
    }
    if( aEdge.sTo === sSelectedId ){
      return [{ sNodeId: aEdge.sFrom, sRelation: aEdge.sRelation, bIncoming: true }];
    }
    return [];
  });
  const maGroup = new Map();
  vaRelationship.forEach(( aLink ) => {
    const aNode = maNode.get( aLink.sNodeId );
    if( aNode === undefined ){ return;}
    const vaLabel = asRelationLabel[ aLink.sRelation ] || [
      aLink.sRelation, aLink.sRelation + "-by"
    ];
    const sLabel = vaLabel[ aLink.bIncoming ? 1 : 0 ];
    const vaNode = maGroup.get( sLabel ) || [];
    if( !vaNode.some(( aEntry ) => aEntry.id === aNode.id )){
      vaNode.push( aNode );
      maGroup.set( sLabel, vaNode );
    }
  });
  maGroup.forEach(( vaNode, sLabel ) => {
    const eItem = fe( "li", null );
    eItem.appendChild( fe( "strong", sLabel + ": " ));
    const eTargets = fe( "ul", null, "relationship-targets" );
    vaNode.forEach(( aNode ) => {
      const eTarget = fe( "li", null );
      if( aNode.id === sSelectedId ){
        const eCurrent = fe( "span", fsNodeTagLabel( aNode ));
        eCurrent.setAttribute( "aria-current", "page" );
        eTarget.appendChild( eCurrent );
      }
      else{
        const eLink = fe( "a", fsNodeTagLabel( aNode ));
        eLink.href = "#node=" + encodeURIComponent( aNode.id );
        eLink.addEventListener( "click", ( e ) => {
          e.preventDefault();
          fSelectNode( aNode.id, { bPushHistory: true });
        });
        eTarget.appendChild( eLink );
      }
      eTargets.appendChild( eTarget );
    });
    eItem.appendChild( eTargets );
    eNodeRelationsList.appendChild( eItem );
  });
  eNodeRelations.hidden = eNodeRelationsList.childElementCount === 0;
}

eFileTabs.addEventListener( "click", ( e ) => {
  const eTab = e.target.closest( "[role=tab]" );
  if( eTab === null ){ return;}
  fCancelFileTransition();
  sActiveTab = eTab.dataset.kind;
  fRenderFileTree();
});

eFileTabs.addEventListener( "keydown", ( e ) => {
  if( ![ "ArrowLeft", "ArrowRight" ].includes( e.key ) ){ return;}
  const vaTab = Array.from( eFileTabs.querySelectorAll( "[role=tab]" ));
  const nCurrent = vaTab.indexOf( e.target.closest( "[role=tab]" ));
  if( nCurrent < 0 ){ return;}
  e.preventDefault();
  const nDelta = e.key === "ArrowRight" ? 1 : -1;
  const eNext = vaTab[ ( nCurrent + nDelta + vaTab.length ) % vaTab.length ];
  eNext.focus({ preventScroll: true });
  eNext.click();
});

fRenderFileTree();
</script>
</body>
</html>
`;
  return sTemplate.replace(
    "__GRAPH_DATA__", () => fsJsonForHtml( aData )
  );
};

// @implements s-e4hinp@ceaad25
// @tested-by #t-u95llp
// @tested-by #t-hun7yr
// @tested-by #t-xmdpl9
const fzTree = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  // @implements s-ru39z3@5f5c95c
  const aArgs = faArgs( vsArg );
  if( aArgs !== null && aArgs.bHelp ){
    fWrite( sUsage );
    return 0;
  }
  if( aArgs === null ){
    fWriteErr( sUsage );
    return 2;
  }
  const fModel = aDeps.faTreeModel || faContextModel;
  const aFs = aDeps.fs || fs;
  let aProject;
  try{
    aProject = fModel( sDirRoot );
  }
  catch( xError ){
    fWriteErr(
      "tree: unable to read the project Concord map: " + xError.message + "\n"
    );
    return 2;
  }
  if( aProject.sProblem !== null ){
    fWriteErr( "tree: " + aProject.sProblem + "\n" );
    return 2;
  }
  // @implements s-bsz0yt@5632c2a
  try{
    const sOutputPath = path.resolve( sDirRoot, aArgs.sOutput );
    const sHtml = fsTreePage( faTreeData( aProject.aModel ));
    aFs.mkdirSync( path.dirname( sOutputPath ), { recursive: true });
    aFs.writeFileSync( sOutputPath, sHtml, "utf8" );
    fWrite( aArgs.sOutput + "\n" );
    return 0;
  }
  catch( xError ){
    fWriteErr( "tree: unable to write HTML page: " + xError.message + "\n" );
    return 1;
  }
};

module.exports = { faArgs, faTreeData, fsTreePage, fzTree };
