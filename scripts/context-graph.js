"use strict";

const { fVisit } = require( "./context-graph-visit.js" );
const { fvaMotiveMatch } = require( "./context-intent-match.js" );

const faNodeMarker = ( aMarker ) => ({
  sType: aMarker.sType,
  sKey: aMarker.sId,
  sPath: aMarker.sPath,
  nLine: aMarker.nLine,
  aMarker,
  nDistance: null,
  asVia: new Set(),
  vaLocation: []
});

const fsNodeKey = ( sType, sKey ) => sType + ":" + sKey;

// @implements s-qb1zch
// @implements s-hedgh3
// #im-177d740b
// @tested-by #it-oehnv5
// @tested-by #ut-inz6av
const fsCodeRegionKey = ( aImpl, sPath ) => {
  const nStart = aImpl.nSourceStartLine || 1;
  const nEnd = ( aImpl.nSourceEndLine || nStart + 1 ) - 1;
  const nGroup = aImpl.nRegionStart ?? aImpl.nScopeLine ?? aImpl.nLine;
  return `${sPath}:L${nStart}-L${nEnd}@${nGroup}`;
};

// @implements s-tnw4o8
// @implements s-hux5ev
// @implements s-1efwfu
// #im-278206b9
// @tested-by #it-39rpji
// @tested-by #ut-2346f0
const fsRegionDetail = ( aFile, aRef ) => {
  const nStart = aRef.nSourceStartLine || 1;
  const nEnd = aRef.nSourceEndLine || nStart + 1;
  if( aFile.bSide ){
    const vsTarget = ( aFile.sTextTarget || "" ).split( "\n" );
    if( aRef.bSourceTargetRange ){
      return vsTarget.slice( nStart - 1, nEnd - 1 )
        .map(( sLine, n ) => `${nStart + n}: ${sLine}`)
        .join( "\n" );
    }
    return ( aFile.vnLineMap || [])
      .slice( nStart - 1, nEnd - 1 )
      .filter(( nLine ) => nLine !== null )
      .map(( nLine ) => `${nLine}: ${vsTarget[ nLine - 1] || ""}`)
      .join( "\n" );
  }
  return aFile.sText.split( "\n" )
    .slice( nStart - 1, nEnd - 1 )
    .map(( sLine, n ) => `${nStart + n}: ${sLine}`)
    .join( "\n" );
};

// @implements s-2ci94r
// #im-a0af992a
// @tested-by #ut-6e07c1
const fsFileDetail = ( aFile ) => {
  const sText = aFile.bSide ? aFile.sTextTarget || "" : aFile.sText;
  return sText.split( "\n" )
    .map(( sLine, n ) => `${n + 1}: ${sLine}`)
    .join( "\n" );
};

// @implements s-l6m7tk
// #im-5db386ef
// @tested-by #ut-15d5b3
const faLegacyTestNode = ( aTest, aCall, maTestNode, asSpec, maNode ) => {
  if( typeof aCall.sUnitId === "string" ){ return null;}
  const vaRelevant = ( aCall.vaStmtCounted || [])
    .filter(( aStmt ) => asSpec.has( aStmt.sId ));
  if( vaRelevant.length === 0 ){ return null;}
  const sKey = fsNodeKey( "t", aTest.sPath );
  let aNode = maTestNode.get( sKey );
  if( aNode === undefined ){
    aNode = {
      sType: "t", sKey: aTest.sPath, sPath: aTest.sPath,
      nDistance: Infinity, asVia: new Set(), vaLocation: [],
      sContent: `// ${aTest.sPath}\n${aTest.sText || ""}`
    };
    maTestNode.set( sKey, aNode );
  }
  vaRelevant.forEach(( aStmt ) => {
    const aSpecNode = maNode.get( fsNodeKey( "s", aStmt.sId ));
    aNode.nDistance = Math.min( aNode.nDistance, aSpecNode.nDistance + 1 );
    aNode.asVia.add( aSpecNode.sGraphKey );
  });
  aNode.vaLocation.push({
    nLine: aCall.nFirstLine || aCall.nLine + 1,
    nStartLine: aCall.nFirstLine || aCall.nLine + 1,
    nEndLine: aCall.nLastLine || aCall.nLine + 1,
    sName: aCall.sName,
    vsStatement: vaRelevant.map(( aStmt ) => aStmt.sId ).sort()
  });
  return aNode;
};

// @implements s-l7o3mk
// @implements s-e2p7qo
// @implements s-1ig26d
// @implements s-prordk
// @implements s-g5k75w
// @implements s-qb1zch
// @implements s-ixtkjn
// @implements s-dmd19e
// @implements s-9ussv8
// @implements s-7clqp3
// @implements s-bvdft3
// @implements s-3e5zk8
// @implements s-s0ly8j
// @implements s-clt7np
// @implements s-wczz3r
// @implements s-27j72w
// @implements s-tksqmb
// @implements s-2846ir
// @implements s-pn6jz3
// @implements s-q9tdw2
// @implements s-ntbxd3
// #im-f65ea28b
// @tested-by #it-jn56nh
// @tested-by #it-qn06ex
// @tested-by #ut-8iu7u0
// @tested-by #it-ay2rs0
// @tested-by #ut-6e43hr
// @tested-by #ut-eqn5hi
// @tested-by #ut-7189n0
// @tested-by #ut-4o4dd8
// @tested-by #ut-8iu7u0
// @tested-by #ut-bhmf3m
const faGraph = ( aModel, sIntent, sRole ) => {
  const maNode = new Map();
  const maDistance = new Map();
  const maVia = new Map();
  const maRootList = new Map(
    aModel.aRootRefs.vaList.map(( aList ) => [ aList.aMarker, aList ])
  );
  const avaConclusion = new Map();
  const faAddConclusion = ( aRoot, aConclusion ) => {
    if( aRoot === null || aConclusion === null
      || ![ "m", "s" ].includes( aRoot.sType )
      || ![ "m", "s" ].includes( aConclusion.sType )
    ){
      return;
    }
    const va = avaConclusion.get( aRoot ) || [];
    va.push( aConclusion );
    avaConclusion.set( aRoot, va );
  };
  aModel.aRootRefs.vaList
    .filter(( aList ) => aList.sReason === null )
    .forEach(( aList ) => aList.vaRef.forEach(( aRef ) => (
      faAddConclusion( aRef.aTarget, aList.aMarker )
    )));
  aModel.aRootRefs.vaInclusion
    .filter(( aIncl ) => aIncl.sReason === null )
    .forEach(( aIncl ) => faAddConclusion( aIncl.aTarget, aIncl.aMarker ));

  // @tested-by #ut-eqn5hi
  const { vsIntentTerms, vaMatch } = fvaMotiveMatch( aModel, sIntent );

  const fNodeForMarker = ( aMarker ) => {
    const sKey = fsNodeKey( aMarker.sType, aMarker.sId );
    if( !maNode.has( sKey )){ maNode.set( sKey, faNodeMarker( aMarker ));}
    const aNode = maNode.get( sKey );
    aNode.sGraphKey = sKey;
    return aNode;
  };
  const vaTodo = vaMatch.map(( aMatch ) => aMatch.aMarker );
  vaMatch.forEach(( aMatch ) => {
    const aNode = fNodeForMarker( aMatch.aMarker );
    aNode.nIntentMatch = aMatch.nMatch;
    aNode.nIntentTerms = aMatch.nIntentTerms;
    aNode.vsIntentMatch = aMatch.vsMatchedTerm;
    maDistance.set( aMatch.aMarker, 0 );
  });
  let nNext = 0;
  const aVisitState = { fNodeForMarker, fsNodeKey, maVia, maDistance, vaTodo };
  // @tested-by #ut-7189n0
  while( nNext < vaTodo.length ){
    const aMarker = vaTodo[ nNext++ ];
    const nDistance = maDistance.get( aMarker );
    ( avaConclusion.get( aMarker ) || []).forEach(( aConclusion ) => (
      fVisit( aVisitState, aMarker, aConclusion, nDistance + 1 )
    ));
    if( aMarker.sType === "s" ){
      const aList = maRootList.get( aMarker );
      if( aList !== undefined && aList.sReason === null ){
        aList.vaRef
          .filter(( aRef ) => aRef.aTarget !== null
            && aRef.aTarget.sType === "m"
          )
          .forEach(( aRef ) => fVisit(
            aVisitState, aMarker, aRef.aTarget, nDistance + 1
          ));
      }
    }
  }
  // @tested-by #it-qn06ex
  maNode.forEach(( aNode, sKey ) => {
    aNode.nDistance = maDistance.get( aNode.aMarker );
    aNode.vsVia = Array.from( maVia.get( aNode.aMarker ) || []).sort();
    aNode.sKey = aNode.aMarker.sId;
    aNode.sGraphKey = sKey;
  });

  const asSpec = new Set(
    Array.from( maNode.values())
      .filter(( aNode ) => aNode.sType === "s")
      .map(( aNode ) => aNode.aMarker.sId)
  );
  if( sRole === "fixer" ){
    // @tested-by #ut-4o4dd8
    const maTestNode = new Map();
    const faTestUnitNode = ( aTest, aCall ) => {
      const sKey = aCall.sUnitId;
      let aNode = maTestNode.get( fsNodeKey( "t", sKey ));
      if( aNode === undefined ){
        aNode = {
          sType: "t", sKey, sPath: aTest.sPath,
          sUnitId: aCall.sUnitId, nDistance: Infinity,
          asVia: new Set(), vaLocation: [],
          sContent: `// ${aTest.sPath}:L${aCall.nFirstLine}-L${aCall.nLastLine}\n`
            + ( aCall.sBody === undefined ? "" : aCall.sBody )
        };
        maTestNode.set( fsNodeKey( "t", sKey ), aNode );
      }
      return aNode;
    };
    aModel.vaTestParsed.forEach(( aTest ) => aTest.vaCall
      .filter(( aCall ) => aCall.sKind === "test")
      .forEach(( aCall ) => {
        const aLegacyNode = faLegacyTestNode(
          aTest, aCall, maTestNode, asSpec, maNode
        );
        if( aLegacyNode !== null ){ return;}
        const vaRelevant = ( aCall.vaStmtCounted || [])
          .filter(( aStmt ) => asSpec.has( aStmt.sId ));
        if( vaRelevant.length === 0 ){ return;}
        const aNode = faTestUnitNode( aTest, aCall );
        vaRelevant.forEach(( aStmt ) => {
          const aSpecNode = maNode.get( fsNodeKey( "s", aStmt.sId ));
          aNode.nDistance = Math.min(
            aNode.nDistance, aSpecNode.nDistance + 1
          );
          aNode.asVia.add( aSpecNode.sGraphKey );
        });
        aNode.vaLocation.push({
          nLine: aCall.nFirstLine || aCall.nLine + 1,
          nStartLine: aCall.nFirstLine || aCall.nLine + 1,
          nEndLine: aCall.nLastLine || aCall.nLine + 1,
          sName: aCall.sName,
          vsStatement: vaRelevant.map(( aStmt ) => aStmt.sId).sort()
        });
      }));

    // @tested-by #ut-h81qmm
    const maCodeNode = new Map();
    const maCodeRegionNode = new Map();
    const maImplNode = new Map();
    const fCodeFileNode = ( sPath ) => {
      const sKey = fsNodeKey( "c", sPath );
      let aNode = maCodeNode.get( sKey );
      if( aNode === undefined ){
        aNode = {
          sType: "c", sKey: sPath, sGraphKey: sKey, sPath,
          nDistance: Infinity, asVia: new Set(), vaLocation: [],
          bPointerOnly: true
        };
        maCodeNode.set( sKey, aNode );
      }
      return aNode;
    };
    const fCodeRegionNode = ( aImpl, sPath, aFile ) => {
      const nStart = aImpl.nSourceStartLine || 1;
      const nEnd = ( aImpl.nSourceEndLine || nStart + 1 ) - 1;
      const nGroup = aImpl.nRegionStart ?? aImpl.nScopeLine ?? aImpl.nLine;
      const sRegionId = `${sPath}|${nGroup}|${nStart}-${nEnd}`;
      const sGraphKey = fsNodeKey( "c", sRegionId );
      let aNode = maCodeRegionNode.get( sGraphKey );
      if( aNode === undefined ){
        aNode = {
          sType: "c", sKey: fsCodeRegionKey( aImpl, sPath ),
          sGraphKey, sPath, nDistance: Infinity,
          asVia: new Set(), vaLocation: [],
          sContent: fsRegionDetail( aFile, aImpl )
        };
        maCodeRegionNode.set( sGraphKey, aNode );
      }
      return aNode;
    };
    aModel.aLines.vaImplements.forEach(( aImpl ) => {
      if( !asSpec.has( aImpl.sId )){ return;}
      const sPath = aImpl.sPathCode || aImpl.sPath;
      const aFile = aModel.vaCode.find(( aEntry ) => aEntry.sPath === sPath );
      if( aFile === undefined ){ return;}
      const aFileNode = fCodeFileNode( sPath );
      const aSpecNode = maNode.get( fsNodeKey( "s", aImpl.sId ));
      const nDistance = aSpecNode.nDistance + 1;
      aFileNode.nDistance = Math.min( aFileNode.nDistance, nDistance );
      aFileNode.asVia.add( aSpecNode.sGraphKey );
      const aLocation = {
        nLine: aImpl.nLine,
        nStartLine: aImpl.nSourceStartLine,
        nEndLine: aImpl.nSourceEndLine - 1,
        sId: aImpl.sId
      };
      aFileNode.vaLocation.push( aLocation );
      if( aImpl.bFileWide ){
        aFileNode.sContent = fsFileDetail( aFile );
        delete aFileNode.bPointerOnly;
        maImplNode.set( aImpl, aFileNode );
        return;
      }
      const aRegionNode = fCodeRegionNode( aImpl, sPath, aFile );
      aRegionNode.nDistance = Math.min( aRegionNode.nDistance, nDistance );
      aRegionNode.asVia.add( aSpecNode.sGraphKey );
      aRegionNode.vaLocation.push( aLocation );
      maImplNode.set( aImpl, aRegionNode );
    });

    ( aModel.aLines.vaTestedBy || aModel.vaCodeRef )
      .filter(( aRef ) => aRef.sKind === "tested-by" && aRef.sReason === null)
      .forEach(( aRef ) => {
        const sPathCode = aRef.sPathCode || aRef.sPath;
        const vaImpl = aModel.aLines.vaImplements.filter(( aImpl ) => (
          ( aImpl.sPathCode || aImpl.sPath ) === sPathCode
          && ( aImpl.nSourceStartLine === undefined
            || aRef.nSourceStartLine === undefined
            || ( aImpl.nSourceStartLine < aRef.nSourceEndLine
              && aImpl.nSourceEndLine > aRef.nSourceStartLine ))
          && asSpec.has( aImpl.sId )
        ));
        if( vaImpl.length === 0 ){ return;}
        const vaCode = Array.from(new Set( vaImpl.map(( aImpl ) => (
          maImplNode.get( aImpl )
        )).filter(( aNode ) => aNode !== undefined )));
        const aTest = aModel.vaTestParsed.find(( aEntry ) => (
          aEntry.sPath === ( aRef.sTestPath || aRef.sTarget )
        ));
        if( vaCode.length === 0 || aTest === undefined ){ return;}
        const aCall = aRef.sTestUnitId === undefined ? null
          : aTest.vaCall.find(( aEntry ) => (
            aEntry.sUnitId === aRef.sTestUnitId
          )) || null;
        const aNode = aCall === null
          ? (() => {
            const sKey = fsNodeKey( "t", aTest.sPath );
            let aLegacy = maTestNode.get( sKey );
            if( aLegacy === undefined ){
              aLegacy = {
                sType: "t", sKey: aTest.sPath, sPath: aTest.sPath,
                nDistance: Math.min(...vaCode.map(( aCode ) => (
                  aCode.nDistance
                ))) + 1,
                asVia: new Set(), vaLocation: [],
                sContent: aTest.sText === undefined ? ""
                  : `// ${aTest.sPath}\n${aTest.sText}`
              };
              maTestNode.set( sKey, aLegacy );
            }
            return aLegacy;
          })()
          : faTestUnitNode( aTest, aCall );
        vaCode.forEach(( aCode ) => {
          aNode.nDistance = Math.min( aNode.nDistance, aCode.nDistance + 1 );
          aNode.asVia.add( aCode.sGraphKey );
          aNode.vaLocation.push({
            sPath: sPathCode, nLine: aRef.nLine,
            sRelation: "@tested-by", sUnitId: aRef.sTestUnitId
          });
        });
      });
    ( aModel.aLines.vaChecks || [])
      .filter(( aRef ) => aRef.sReason === null)
      .forEach(( aRef ) => {
        const sPathCode = aRef.sPathCode || aRef.sPath;
        const vaImpl = aModel.aLines.vaImplements.filter(( aImpl ) => (
          ( aImpl.sPathCode || aImpl.sPath ) === sPathCode
          && ( aImpl.nSourceStartLine === undefined
            || aRef.nSourceStartLine === undefined
            || ( aImpl.nSourceStartLine < aRef.nSourceEndLine
              && aImpl.nSourceEndLine > aRef.nSourceStartLine ))
          && asSpec.has( aImpl.sId )
        ));
        if( vaImpl.length === 0 ){ return;}
        const aMarker = aModel.vaMarker.find(( aEntry ) => (
          aEntry.sType === "i" && aEntry.sId === aRef.sId
        ));
        if( aMarker === undefined ){ return;}
        const aNode = fNodeForMarker( aMarker );
        const vaCode = Array.from(new Set( vaImpl.map(( aImpl ) => (
          maImplNode.get( aImpl )
        )).filter(( aCode ) => aCode !== undefined )));
        if( vaCode.length === 0 ){ return;}
        vaCode.forEach(( aCode ) => {
          aNode.nDistance = Math.min( aNode.nDistance === null
            ? Infinity : aNode.nDistance,
            aCode.nDistance + 1 );
          aNode.vsVia = Array.from(new Set([
            ...( aNode.vsVia || [] ), aCode.sGraphKey
          ])).sort();
        });
        aNode.sContent = aMarker.sTextIncluded || aMarker.sTextRaw || "";
      });
    [ ...maTestNode.values(), ...maCodeNode.values(),
      ...maCodeRegionNode.values() ].forEach(( aNode ) => {
      aNode.vsVia = Array.from( aNode.asVia ).sort();
      delete aNode.asVia;
      maNode.set( aNode.sGraphKey || fsNodeKey( aNode.sType, aNode.sKey ), aNode );
    });
  }
  else{
// @implements s-qi3gai
// @implements s-yhqoz3
// #im-b9ed9f77
// @tested-by #ut-iou2w8
    const maArtifact = new Map();
    const faAddPointer = ( sType, sPath, aFrom, aLocation,
      sSourcePath = sPath ) => {
      const sKey = fsNodeKey( sType, sPath );
      let aNode = maArtifact.get( sKey );
      if( aNode === undefined ){
        aNode = {
          sType, sKey: sPath, sPath: sSourcePath,
          nDistance: aFrom.nDistance + 1,
          asVia: new Set(), vaLocation: []
        };
        maArtifact.set( sKey, aNode );
      }
      aNode.nDistance = Math.min( aNode.nDistance, aFrom.nDistance + 1 );
      aNode.asVia.add( aFrom.sGraphKey || fsNodeKey( aFrom.sType, aFrom.sKey ));
      if( aLocation !== null ){ aNode.vaLocation.push( aLocation );}
    };
    aModel.vaTestParsed.forEach(( aTest ) => aTest.vaCall
      .filter(( aCall ) => aCall.sKind === "test")
      .forEach(( aCall ) => ( aCall.vaStmtCounted || [])
        .filter(( aStmt ) => asSpec.has( aStmt.sId ))
        .forEach(( aStmt ) => faAddPointer(
          "t", typeof aCall.sUnitId === "string"
            ? aCall.sUnitId : aTest.sPath,
          maNode.get( fsNodeKey( "s", aStmt.sId )),
          { nLine: aCall.nFirstLine || aCall.nLine + 1,
            nEndLine: aCall.nLastLine || aCall.nLine + 1,
            sName: aCall.sName }, aTest.sPath
        ))));
    aModel.aLines.vaImplements.forEach(( aImpl ) => {
      if( !asSpec.has( aImpl.sId )){ return;}
      const aFrom = maNode.get( fsNodeKey( "s", aImpl.sId ));
      const sPath = aImpl.sPathCode || aImpl.sPath;
      faAddPointer( "c", sPath, aFrom, {
        nLine: aImpl.nLine, sId: aImpl.sId
      });
      if( !aImpl.bFileWide ){
        faAddPointer( "c", fsCodeRegionKey( aImpl, sPath ), aFrom, {
          nLine: aImpl.nLine,
          nStartLine: aImpl.nSourceStartLine,
          nEndLine: aImpl.nSourceEndLine - 1,
          sId: aImpl.sId
        }, sPath );
      }
    });
    ( aModel.aLines.vaTestedBy || aModel.vaCodeRef )
      .filter(( aRef ) => aRef.sKind === "tested-by" && aRef.sReason === null)
      .forEach(( aRef ) => {
        const sPathCode = aRef.sPathCode || aRef.sPath;
        const aCode = maArtifact.get( fsNodeKey( "c", sPathCode ));
        const aTest = aModel.vaTestParsed.find(( aEntry ) => (
          aEntry.sPath === ( aRef.sTestPath || aRef.sTarget )
        ));
        if( aCode === undefined || aTest === undefined ){ return;}
        const aUnit = aRef.sTestUnitId === undefined ? null
          : aTest.vaCall.find(( aCall ) => (
            aCall.sUnitId === aRef.sTestUnitId
          ));
        if( aRef.sTestUnitId !== undefined && aUnit === undefined ){ return;}
        const sTarget = aUnit === null ? aTest.sPath
          : aUnit.sUnitId;
        faAddPointer( "t", sTarget, aCode, {
          sPath: sPathCode, nLine: aRef.nLine, sRelation: "@tested-by"
        }, aTest.sPath );
      });
    maArtifact.forEach(( aNode ) => {
      aNode.vsVia = Array.from( aNode.asVia ).sort();
      delete aNode.asVia;
      maNode.set( fsNodeKey( aNode.sType, aNode.sKey ), aNode );
    });
  }
  maNode.forEach(( aNode ) => {
    aNode.vaLocation = Array.from(new Map(aNode.vaLocation.map(( aLocation ) => (
      [ JSON.stringify( aLocation ), aLocation ]
    ))).values());
  });
  return { sProblem: null, vsIntentTerms, vaNode: Array.from( maNode.values()) };
};

module.exports = {
  faGraph, faLegacyTestNode,
  fsCodeRegionKey, fsRegionDetail, fsFileDetail
};
