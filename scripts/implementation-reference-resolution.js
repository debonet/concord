"use strict";

const { fbLegacySpecificationLinkHashes } = require(
  "./specification-link-policy.js"
);
const { fsTypeLine } = require( "./artifact-reference-syntax.js" );

const faLineForId = ( aIndex, sId ) => {
  const vaPlace = aIndex.avaMarkerForId.get( sId ) || [];
  const vaBody = aIndex.avaMarkerForBody.get( sId.slice( 2 )) || [];
  const sIdRetyped = vaPlace.length === 0 && vaBody.length === 1
    ? vaBody[ 0 ].sId
    : null;
  return {
    aLine: vaPlace.length === 1 ? vaPlace[ 0 ] : null,
    cPlace: vaPlace.length,
    sIdRetyped,
    aNamed: vaBody.length === 0 ? null : vaBody[ 0 ]
  };
};

const fsReasonRetyped = ( sIdRetyped ) => (
  "retyped: now " + sIdRetyped + ", a line of type "
  + fsTypeLine( sIdRetyped[ 0 ])
);

// @implements s-bw4530
// @implements s-271vlg
// @implements s-tghouh
// @implements s-5i9gec
// @implements s-cwh5k5
// @implements s-0lutrv
// @implements s-3qxx5r
// #im-b9ea5d4c
// @tested-by #ut-e4e2wq
// @tested-by #ut-zjd1p3
// @tested-by #it-23tlbh
// @tested-by #it-jzl074
// @tested-by #it-xcwnkh
// @tested-by #it-9jwv28
// @tested-by #it-1fmsk6
// @tested-by #it-3vd6vr
// @tested-by #it-iw4p0w
// @tested-by #ut-fq4cjz
// @tested-by #ut-15n7tl
const fvaCodeReferenceResolved = ( aModel, aProviders = {}) => {
  const {
    fvaCodeReferenceForFile,
    faResolvedForCodeRef: fResolveCodeRef = faResolvedForCodeRef,
    faResolvedForTestedByRef: fResolveTestedByRef = faResolvedForTestedByRef,
    faLineForId: fLineForId = faLineForIdLocal
  } = aProviders;
  if( typeof fvaCodeReferenceForFile !== "function" ){
    throw new TypeError( "fvaCodeReferenceForFile is required" );
  }
  const vaTestPath = new Set(( aModel.vaTestParsed || []).map(( aTest ) => (
    aTest.sPath
  )));
  const maResolvedForRef = new Map();
  const vaRef = ( aModel.vaCode || []).flatMap(( aFile ) => (
    aModel.aParseCache === undefined
      ? fvaCodeReferenceForFile( aFile )
      : aModel.aParseCache.fxParse(
        "code", aFile, ( aInput ) => fvaCodeReferenceForFile({
          ...aInput,
          bSide: aFile.bSide,
          sPathSidecar: aFile.sPathSidecar,
          vaOverlayDirective: aFile.vaOverlayDirective,
          vnLineMap: aFile.vnLineMap
        })
      )
  ));
  aModel.vaCodeRef = vaRef.filter(( aRef ) => aRef.sKind === "implements" )
    .map(( aRef ) => {
      const aResolved = fResolveCodeRef( aModel, aRef );
      maResolvedForRef.set( aRef, aResolved );
      return aResolved;
    });
  const vaResolved = vaRef.map(( aRef ) => {
    if( aRef.sKind === "implements" ){
      return maResolvedForRef.get( aRef );
    }
    // @implements s-4hsltb
    // @implements s-x8xwmn
    // #im-a5baa815
    // @tested-by #it-ovl6oa
    // @tested-by #ut-avtzj3
    if( aRef.sKind === "tested-by" ){
      return fResolveTestedByRef( aModel, aRef, vaTestPath );
    }
    // @implements s-bqioq5
    // #im-5bc59012
    // @tested-by #ut-b3v745
    const vsId = aRef.sTarget.match( /^([a-z]-[a-z0-9]{6})$/ );
    const vsStamped = ( aRef.sTarget + "@" + aRef.sStamp ).match(
      /^([a-z]-[a-z0-9]{6})@([0-9a-f]{7})$/
    );
    let sReason = null;
    let aLine = null;
    if( aRef.bMisplaced ){ sReason = "misplaced";}
    else if( !aRef.bWell ){ sReason = "malformed";}
    else{
      const sId = vsId === null ? null : vsId[ 1 ];
      const aFound = sId === null ? null : fLineForId( aModel, sId );
      if( vsId === null ){ sReason = "malformed";}
      else if( aFound.cPlace !== 1 ){
        sReason = "statement id does not resolve uniquely";
      }
      else {
        aLine = aFound.aLine;
        const sExpectedType = aRef.sKind === "implements" ? "s" : "i";
        if( aLine.sType !== sExpectedType ){
          sReason = "names a line of type " + fsTypeLine( aLine.sType );
        }
        else if( sExpectedType === "i" && vsStamped === null ){
          sReason = "malformed";
        }
        else if( sExpectedType === "s" && aRef.sStamp !== ""
          && !fbLegacySpecificationLinkHashes()){
          sReason = "hash-qualified specification reference is no longer supported";
        }
        else if( aRef.sStamp !== "" && aLine.sHash !== aRef.sStamp ){
          sReason = "stale hash";
        }
      }
    }
    return { ...aRef, sReason, sId: aLine === null ? null : aLine.sId };
  });
  // @implements s-0n3sm5
  // @implements s-k3nucf
  // @implements s-sy7274
  // @implements s-w4wun2
  // #im-1cf3a4b7
  // @tested-by #it-u3h6uq
  // @tested-by #it-5jqrjz
  // @tested-by #it-bi81d3
  // @tested-by #it-r2298f
  // @tested-by #it-rjuxmq
  // @tested-by #ut-urvq15
  return vaResolved.concat(( aModel.vaTestParsed || []).flatMap(( aTest ) => (
    ( aTest.vaImplements || []).concat( aTest.vaRefMisplaced || [])
  )));
};

const faLineForIdLocal = ( aIndex, sId ) => {
  const vaPlace = aIndex.avaMarkerForId.get( sId ) || [];
  return { aLine: vaPlace.length === 1 ? vaPlace[ 0 ] : null,
    cPlace: vaPlace.length };
};

// @implements s-bqb2j0
// @implements s-k3sml3
// @implements s-4f3e10
// @implements s-9bf0e6
// @implements s-bdf164
// @implements s-0lutrv
// @implements s-sd2ek1
// #im-77fb0c58
// @tested-by #ut-9p7fwi
const faResolvedForCodeRef = ( aModel, aRef ) => {
  const vsId = aRef.sTarget.match( /^([a-z]-[a-z0-9]{6})$/ );
  const aFound = vsId === null ? null : faLineForId( aModel, vsId[ 1 ] );
  const sReason = aRef.bEmptySourceRegion ? "empty source region"
    : aRef.bMisplaced ? "misplaced"
    : !aRef.bWell || vsId === null
    ? "malformed"
    : aFound.cPlace !== 1 ? "statement id does not resolve uniquely"
      : aFound.aLine.sType !== "s" ? "names a line of type "
        + fsTypeLine( aFound.aLine.sType )
        : aFound.aLine.sType === "s" && aRef.sStamp !== ""
          && !fbLegacySpecificationLinkHashes()
          ? "hash-qualified specification reference is no longer supported"
        : aRef.sStamp !== "" && aFound.aLine.sHash !== aRef.sStamp
          ? "stale hash" : null;
  return {
    ...aRef, sReason, sId: sReason === null ? vsId[ 1 ] : null
  };
};

// @implements s-kdmfml
// @implements s-23wmhe
// @implements s-3uwmnn
// @implements s-50dzy6
// @implements s-d4b5k9
// @implements s-gkhfa4
// @implements s-xnjvmq
// @implements s-yyl1i0
// @implements s-uc5ici
// @implements s-dugs24
// @implements s-5pn25t
// @implements s-se9cfh
// @implements s-jn9ps5
// @implements s-lnueks
// @implements s-0lutrv
// #im-8b85b593
// @tested-by #ut-5sau87
const faResolvedForTestedByRef = ( aModel, aRef, vaTestPath ) => {
  const vsStableTarget = /^#((?:ut|it|t)-[a-z0-9]{6})$/.exec( aRef.sTarget );
  const vsLegacyTarget = /^(.+)#(tu-[0-9a-f]{8})$/.exec( aRef.sTarget );
  const bUnitTarget = vsStableTarget !== null || vsLegacyTarget !== null;
  let sReason = null;
  let aTest = null;
  let sTestPath = null;
  let sTestUnitId = null;
  if( aRef.bMisplaced ){ sReason = "misplaced";}
  else if( !aRef.bWell ){ sReason = "malformed";}
  if( sReason === null && !bUnitTarget && aRef.sTarget.includes( "#" )){
    sReason = "malformed test-unit target";
  }
  let aTestUnit = null;
  if( sReason === null && vsStableTarget !== null ){
    const vaFound = aModel.vaTestParsed.flatMap(( aEntry ) => (
      aEntry.vaCall.filter(( aCall ) => aCall.sKind === "test"
        && aCall.sUnitId === vsStableTarget[ 1 ] )
        .map(( aCall ) => ({ aTest: aEntry, aCall }))
    ));
    if( vaFound.length !== 1 ){
      sReason = vaFound.length === 0
        ? "no test unit has that id" : "test unit id is ambiguous";
    }
    else{
      aTestUnit = vaFound[ 0 ];
      const sPrefixKind = vsStableTarget[ 1 ].startsWith( "ut-" )
        ? "unit" : vsStableTarget[ 1 ].startsWith( "it-" )
          ? "integration" : null;
      if( sPrefixKind !== null
        && aTestUnit.aCall.sTestKind !== sPrefixKind
      ){
        sReason = "test-unit identity kind does not match its marker";
        aTestUnit = null;
      }
    }
  }
  else if( sReason === null && vsLegacyTarget !== null ){
    const aLegacyTest = aModel.vaTestParsed.find(( aEntry ) => (
      aEntry.sPath === vsLegacyTarget[ 1 ]
    ));
    const vaFound = ( aLegacyTest?.vaCall || [])
      .filter(( aCall ) => aCall.sKind === "test"
        && aCall.sLegacyUnitId === vsLegacyTarget[ 2 ] );
    if( vaFound.length !== 1 ){
      sReason = vaFound.length === 0
        ? "no test unit has that legacy id" : "test unit id is ambiguous";
    }
    else{ aTestUnit = { aTest: aLegacyTest, aCall: vaFound[ 0 ] };}
  }
  else if( sReason === null ){
    const sPath = aRef.sTarget;
    aTest = aModel.vaTestParsed.find(( aEntry ) => aEntry.sPath === sPath );
    sTestPath = sPath;
    if( !vaTestPath.has( sPath )){ sReason = "no such declared test file";}
  }
  if( sReason === null && bUnitTarget ){
    aTest = aTestUnit.aTest;
    sTestPath = aTest.sPath;
    sTestUnitId = aTestUnit.aCall.sUnitId;
    aRef.sTestKind = aTestUnit.aCall.sTestKind || "unclassified";
    aRef.bLegacyTestUnit = vsLegacyTarget !== null
      || vsStableTarget?.[ 1 ].startsWith( "t-" ) === true;
  }
  if( sReason === null ){
    const sPathCode = aRef.sPathCode || aRef.sPath;
    const asImpl = new Set( aModel.vaCodeRef
      .filter(( aImpl ) => aImpl.sReason === null
        && ( aImpl.sPathCode || aImpl.sPath ) === sPathCode
        && aImpl.nSourceStartLine < aRef.nSourceEndLine
        && aImpl.nSourceEndLine > aRef.nSourceStartLine )
      .map(( aImpl ) => aImpl.sId ));
    let vaProof;
    if( !bUnitTarget ){
      vaProof = aTest.vaLink.filter(( aLink ) => aLink.sReason === null );
    }
    else {
      vaProof = [ aTestUnit.aCall ].flatMap(( aCall ) => aTest.vaLink
        .filter(( aLink ) => aLink.sReason === null
          && aLink.nRegionStart < aCall.nEnd
          && aLink.nRegionEnd > aCall.nStart )
        .map(( aLink ) => aLink.aStmt ));
    }
    if( !vaProof.some(( aStmt ) => asImpl.has( aStmt.sId )) ){
      sReason = !bUnitTarget
        ? "test proves no statement implemented in this region"
        : "named test unit proves no statement implemented in this region";
    }
    else if( bUnitTarget && aRef.bFileWide
      && Array.from( asImpl ).some(( sId ) => !vaProof.some(( aStmt ) => (
        aStmt.sId === sId
      )))
    ){
      sReason = "named test unit does not prove every statement implemented by this file";
    }
    aRef.bLegacyTestFile = !bUnitTarget;
  }
  return { ...aRef, sReason, sId: null, sTestPath, sTestUnitId };
};

module.exports = {
  faResolvedForCodeRef,
  faResolvedForTestedByRef,
  fvaCodeReferenceResolved
};
