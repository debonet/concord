"use strict";

const crypto = require( "crypto" );
const {
  faFunctionNavigationGroups, faMarkdownNavigationGroups, fAssignNavigationTags
} = require( "./tree-navigation.js" );
const {
  fnLineOffset, fbConcordDirectiveLine, faSnippetForGroup, faSourceRegion,
  faTreeSources, fApplyTaggedSnippets, faSourceOutput
} = require( "./tree-source-data.js" );
const asType = new Set([ "m", "s", "i", "g", "impl", "tu", "t", "c" ]);

// @implements s-x5ol0d
// #im-c4191d3a
// @tested-by #ut-fgysqy
const fsNodeId = ( sType, sKey ) => sType + ":" + sKey;

// @implements s-fvq6z2
// @implements s-v96kym
// #im-98f8ee91
// @tested-by #ut-72stdc
const fsNodeLabel = ( aNode ) => {
  if( aNode.sType === "impl" ){ return aNode.sKey;}
  if( aNode.sType === "tu" ){
    const sKind = ({ unit: "Unit", integration: "Integration",
      unclassified: "Unclassified" }[ aNode.sTestKind ] || "Unclassified");
    return "#" + aNode.sKey + " · " + sKind;
  }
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

// @implements s-4278l4
// #im-fbad87cf
// @tested-by #ut-5ka0fd
const fsLegacyImplementationKey = ( sPath, nStart, nEnd, bWholeFile = false ) => {
  const sRange = bWholeFile
    ? "whole-file"
    : `L${nStart}-L${nEnd}`;
  const sHash = crypto.createHash( "sha256" )
    .update( `${sPath}:${sRange}`, "utf8" )
    .digest( "hex" ).slice( 0, 8 );
  return "#im-" + sHash;
};

// @implements s-9eh7mg
// #im-ce375105
// @tested-by #ut-atosey
const fAddSupersessionEdges = ( aModel, fAddEdge ) => (
  ( aModel.vaSupersession || []).forEach(( aEntry ) => fAddEdge(
    fsNodeId( "m", aEntry.sOld ), fsNodeId( "m", aEntry.sNew ),
    "superseded by", {
      sPath: aEntry.aOld.sPath, nLine: aEntry.aOld.nLine
    }
  ))
);

// @implements s-x5ol0d
// @implements s-v76hlt
// @implements s-66q4xz
// @implements s-rhxy5e
// @implements s-1xji25
// @implements s-f6hd06
// @implements s-cvzhmv
// @implements s-b5yw5x
// @implements s-2dq3c4
// @implements s-yy6qyo
// @implements s-bmmmrm
// @implements s-m5inu7
// @implements s-ykfg0k
// #im-893d7030
// @tested-by #it-6r4slb
// @tested-by #it-ybn0le
// @tested-by #it-c0utsm
// @tested-by #it-qy1vbg
// @tested-by #it-ohe6qc
// @tested-by #ut-vsjedi
// @tested-by #ut-tc5pxc
// @tested-by #ut-cjmi9z
// @tested-by #ut-8ur1le
const faTreeData = ( aModel, aOptions = {}) => {
  const maNode = new Map();
  const maEdge = new Map();
  const vaImplGroup = [];
  const maSource = faTreeSources( aModel, fsNodeId );
  const aModules = aOptions.aModules || { modules: [],
    unassigned_specification_ids: [] };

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
          sName: aCall.sName || "",
          sUnitId: aCall.sUnitId,
          sTestKind: aCall.sTestKind || "unclassified"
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
          sTestKind: aCall.sTestKind || "unclassified",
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
        if( aSource && !aSource.vaTag.some(( aTag ) => (
          aTag.sNodeId === aUnit.id && aTag.sToken === "#" + aCall.sUnitId
        ))){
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
    ( aTest.vaGuard || []).map(( aLink ) => ({ aLink, sRelation: "guards" }))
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
      const sKey = `${aTest.sPath}:L${nStart}-L${nEnd - 1}`;
      const aNode = fAddNode( "t", sKey, {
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

  fAddSupersessionEdges( aModel, fAddEdge );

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
    const sKey = aRef.sImplementationId === null
      || aRef.sImplementationId === undefined
      ? fsLegacyImplementationKey(
        sPathCode, aRange.nStartLine, nEndLine, bWholeFile
      )
      : "#im-" + aRef.sImplementationId;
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
    if( aNode.sType !== "impl" ){ return;}
    const aSource = maSource.get( aNode.sPath );
    if( aSource?.vaTag.some(( aTag ) => (
      aTag.sNodeId === aNode.id && aTag.sToken.includes( aNode.sKey )
    ))){ return; }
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
    [ "m", "s", "g", "i", "t", "tu", "impl", "c" ].indexOf( aA.sType )
      - [ "m", "s", "g", "i", "t", "tu", "impl", "c" ].indexOf( aB.sType )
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
    if( /\.(?:md|markdown)$/i.test( aSource.sPath )){
      faMarkdownNavigationGroups( aSource );
    }
    else if( aSource.bCode ){
      faFunctionNavigationGroups( aSource );
    }
    fAssignNavigationTags( aSource, maNode );
  });
  const vaModule = aModules.modules;
  return {
    vaNode, vaEdge,
    vaModule,
    vsUnassignedSpec: aModules.unassigned_specification_ids,
    vaModuleProposal: aOptions.aModuleReport?.recommendations || [],
    module_ownership_source: aOptions.aModuleReport?.ownership_source || null,
    accepted_module_map_fingerprint: aOptions.aModuleReport?.accepted_map_fingerprint || null,
    bHasModuleReport: aOptions.aModuleReport !== null
      && aOptions.aModuleReport !== undefined,
    sModuleReportStatus: aOptions.sModuleReportStatus
      || "Run concord propose-modules --prompt to prepare a module proposal.",
    vaSource: faSourceOutput( maSource, maNode, maFileKind )
  };
};

module.exports = {
  fsNodeId, faSnippetForGroup, faTreeSources,
  faFunctionNavigationGroups, faMarkdownNavigationGroups,
  fAssignNavigationTags, fAddSupersessionEdges, faSourceRegion, faTreeData
};
