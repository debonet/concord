"use strict";

const aIndex = require( "./spec-map-index.js" );
const { faReportSections } = require( "./spec-map-report-sections.js" );
const { fnPrefixMatched } = require( "./concord-path-scope.js" );
const { fbCallCoveredBy, fsPlace } = require( "./spec-map-core-helpers.js" );

const fvsLineGrouped = ( vaEntry, fvsLine ) => vaEntry.flatMap((
  aEntry, n
) => (
  n === 0 || vaEntry[ n - 1 ].sPath !== aEntry.sPath ? [ aEntry.sPath ] : []
).concat( fvsLine( aEntry )));

const faReportComposition = () => {
  // @implements s-k4md8p
  // @tested-by #ut-5ynag2
  // #im-f07e7c89
  const aReport = faReportSections({
    fsWords: aIndex.fsWords,
    fvsLineGrouped
  });
  const {
    faMarkerOf, fsGuardWord, fsIdForLink, fsIdShown, fsLineForBad,
    fsLineForCodeRef, fsLineForDangling, fsLineForFence, fsLineForFollows,
    fsLineForIncomplete, fsLineForMarker, fsLineForNoCode,
    fsLineForObsoleteSpec, fsLineForProblem, fsLineForRederive,
    fsLineForRefEntry, fsLineForSide, fsLineForUnbacked, fsLineForUnproved,
    fsLineOf, fsLineStale, fsRegion, fsSection,
    fsSectionProblem, fsSectionSideFiles, fsSectionUnproved,
    fvsLineForArch, fvsLineForRoot, fvsSectionLines, fvsSectionObs,
    fvsSectionOwner, fvsSectionStmt, fvsSectionUnlinked
  } = aReport;

  const aListUnresolved = {
    nList: 4, sKey: "vaUnresolved", fsLine: fsLineForBad
  };
  // @implements s-w75973
  // #im-a5d45b91
  // @tested-by #it-hwfuk6
  // @tested-by #it-wuv5kc
  // @tested-by #ut-x51ndk
  const aListMarkerBad = {
    nList: 6, sKey: "vaMarkerBad", fsLine: fsLineForBad
  };
  // @implements s-emmdvh
  // #im-4df5d088
  // @tested-by #ut-dvu431
  // @tested-by #it-ocij5f
  const aListUnproved = {
    nList: 7, sKey: "vaUnproved", fsLine: fsLineForUnproved,
    bComplete: true
  };
  const aListLinkBad = {
    nList: 8, sKey: "vaLinkBad", fsLine: fsLineForBad
  };
  const aListStale = {
    nList: 9, sKey: "vaStale", fsLine: fsLineStale
  };
  // @implements s-xuw25u
  // #im-be97002a
  // @tested-by #it-btyqry
  // @tested-by #it-93ufpm
  // @tested-by #ut-b2sgvj
  const aListIncomplete = {
    nList: 10, sKey: "vaIncomplete", fsLine: fsLineForIncomplete,
    bComplete: true
  };
  const aListRootBad = {
    nList: 13, sKey: "vaRootBad", fsLine: fsLineForBad
  };
  const aListRederive = {
    nList: 16, sKey: "vaRederive", fsLine: fsLineForRederive,
    faPlace: faMarkerOf
  };
  // @implements s-cov7pg
  // #im-3be5c999
  // @tested-by #it-n8crnv
  // @tested-by #ut-vgl79e
  const aListFence = {
    nList: 18, sKey: "vaFenceUnclosed", fsLine: fsLineForFence
  };
  // @implements s-gueyj8
  // #im-a6df998f
  // @tested-by #it-hwfuk6
  // @tested-by #ut-jbej3b
  const aListDangling = {
    nList: 22, sKey: "vaDangling", fsLine: fsLineForDangling,
    faPlace: faMarkerOf
  };
  // @implements s-bmkxya
  // #im-92009325
  // @tested-by #it-rf1p53
  // @tested-by #ut-6ljabi
  const aListFollowsBad = {
    nList: 26, sKey: "vaFollowsBad", fsLine: fsLineForFollows
  };
  // @implements s-ocpfpw
  // #im-c8f062c8
  // @tested-by #it-frhmea
  // @tested-by #it-y4bnx6
  // @tested-by #ut-yiipa2
  const aListNoCode = {
    nList: 28, sKey: "vaNoCode", fsLine: fsLineForNoCode,
    faPlace: faMarkerOf
  };
  const aListNoImplementation = {
    nList: 31, sKey: "vaNoImplementation", fsLine: fsLineForMarker,
    bComplete: true, faPlace: faMarkerOf
  };
  // @implements s-2vgnq6
  // #im-3d84b610
  // @tested-by #it-abwy00
  // @tested-by #it-ghfc68
  // @tested-by #ut-79rv2d
  const aListStatusConflict = {
    nList: 36,
    sKey: "vaStatusConflict",
    fsLine: ( aEntry ) => fsLineForMarker( aEntry.aMarker )
      + "  implemented by "
      + Array.from( new Set( aEntry.vaRef.map(( aRef ) => (
        aRef.sPathCode || aRef.sPath
      )))).join( ", " ),
    faPlace: ( aEntry ) => aEntry.aMarker
  };
  // @implements s-sw5amm
  // #im-44af7e4d
  // @tested-by #it-54e11h
  // @tested-by #ut-61a5fo
  const aListNoTestedBy = {
    nList: 32,
    sKey: "vaNoTestedBy",
    fsLine: ( aFile ) => aFile.sPath,
    bComplete: true,
    faPlace: ( aFile ) => ({ sPath: aFile.sPath, nLine: 1 })
  };
  // @implements s-e6klm5
  // @implements s-tghouh
  // @tested-by #it-23tlbh
  // @tested-by #it-54e11h
  // @tested-by #it-1fmsk6
  // @tested-by #it-jzl074
  // @tested-by #it-xcwnkh
  // @tested-by #it-9jwv28
  // @tested-by #ut-pszq2n
  // #im-89b2a2cc
  const aListCodeRefBad = {
    nList: 33, sKey: "vaCodeRefBad", fsLine: fsLineForCodeRef,
    faPlace: ( aRef ) => aRef
  };
  // @implements s-8qhv2d
  // #im-44015f77
  // @tested-by #it-he4q1k
  // @tested-by #ut-0606w0
  const aListSideBad = {
    nList: 38, sKey: "vaSideBad", fsLine: fsLineForSide,
    faPlace: ( aSide ) => ({ sPath: aSide.sPath, nLine: 1 })
  };
  // @implements s-qsqazd
  // #im-a45ee01f
  // @tested-by #it-rrpzd3
  // @tested-by #it-tb1ht8
  // @tested-by #ut-8o4u9u
  const aListTestIdentityBad = {
    nList: 40,
    sKey: "vaTestIdentityBad",
    fsLine: ( aEntry ) => aEntry.sPath + ":" + aEntry.nLine
      + "  " + aEntry.sProblem,
    faPlace: ( aEntry ) => aEntry
  };
  // @implements s-cbasgi
  // #im-7dcb1202
  // @tested-by #ut-2r1waz
  const aListImplementationIdentityBad = {
    nList: 45,
    sKey: "vaImplementationIdentityBad",
    fsLine: ( aEntry ) => aEntry.sPath + ":" + aEntry.nLine
      + "  " + aEntry.sProblem,
    faPlace: ( aEntry ) => aEntry
  };
  // @implements s-sxksqw
  // #im-d6ff8c62
  // @tested-by #it-gaoaym
  // @tested-by #ut-l8nuxk
  // @tested-by #ut-vbyhun
  const aListSupersessionBad = {
    nList: 37, sKey: "vaSupersessionBad", fsLine: fsLineForBad,
    faPlace: ( aEntry ) => aEntry
  };
  // @implements s-99gqqj
  // #im-0cf79f21
  // @tested-by #it-gr3ze5
  // @tested-by #ut-kjw9vq
  const aListObsBad = {
    nList: 34, sKey: "vaObsBad", fsLine: fsLineOf
  };
  // @implements s-m4ejnc
  // #im-de4c2c3d
  // @tested-by #it-v28gdm
  // @tested-by #it-c67w6t
  // @tested-by #ut-umdziu
  const aListCitationDangling = {
    nList: 35, sKey: "vaCitationDangling", fsLine: fsLineOf
  };
  // @implements s-5558fm
  // @tested-by #ut-kfezav
  // @tested-by #ut-bnywro
  // #im-1598dae7
  const vaListFence = [
    aListUnresolved, aListMarkerBad, aListUnproved, aListLinkBad, aListStale,
    aListIncomplete, aListRootBad, aListFence, aListDangling, aListFollowsBad,
    aListNoCode, aListNoImplementation, aListNoTestedBy, aListCodeRefBad,
    aListSupersessionBad, aListStatusConflict, aListSideBad,
    aListImplementationIdentityBad
  ];
  // @implements s-t5e8r6
  // @tested-by #ut-h0n8kz
  // #im-f9be9dd3
  const fbAlways = () => true;
  // @implements s-t5e8r6
  // @tested-by #ut-z63wva
  // #im-1b360c22
  const fbIdAbsent = ( aEntry ) => aEntry.bIdAbsent;
  // @implements s-qvdtqg
  // @tested-by #ut-i86e2z
  // #im-6334e689
  const faGuardRefusalRules = () => [
    [ aListLinkBad, fbIdAbsent ], [ aListStale, fbAlways ]
  ];
  // @implements s-t5e8r6
  // @implements s-h8nkcp
  // @implements s-ol2dmr
  // @implements s-r95w4f
  // @implements s-qsqazd
  // @implements s-iml1z7
  // @tested-by #ut-vzs96h
  // @tested-by #ut-6n1kwq
  // @tested-by #ut-p88swv
  // #im-bf768cb9
  const vtListRefusing = [
    ...faGuardRefusalRules(),
    [ aListRootBad, fbIdAbsent ], [ aListRederive, fbAlways ],
    [ aListFollowsBad, ( aEntry ) => aEntry.bStale || aEntry.bIdAbsent ],
    [ aListNoCode, fbAlways ], [ aListCodeRefBad, fbAlways ],
    [ aListDangling, fbAlways ], [ aListObsBad, fbAlways ],
    [ aListCitationDangling, fbAlways ], [ aListStatusConflict, fbAlways ],
    [ aListSupersessionBad, fbAlways ], [ aListSideBad, fbAlways ],
    [ aListTestIdentityBad, fbAlways ],
    [ aListImplementationIdentityBad, fbAlways ]
  ];
  // @implements s-tdw4gj
  // @tested-by #ut-x59mau
  // #im-8fc33f66
  const fbListCounts = ( aMap, aList ) => !aList.bComplete || aMap.bComplete;
  // @implements s-dila0o
  // @implements s-mbcxy1
  // @implements s-b8vvpd
  // @implements s-n8uc4k
  // @implements s-fsp1a2
  // @implements s-w8oal2
  // @tested-by #ut-b0ru1f
  // #im-22716ccd
  const fbClean = ( aMap ) => vaListFence.every(( aList ) => (
    !fbListCounts( aMap, aList ) || aMap[ aList.sKey ].every(( aEntry ) => (
      ( aList === aListUnproved || aList === aListNoImplementation )
        && aEntry.bNotImplemented
    ))
  ));
  // @implements s-ns2gme
  // @tested-by #ut-8pw3sr
  // #im-4ce686a4
  const fsLineForCall = ( aCall, sLabel ) => (
    aCall.sPath + ":" + ( aCall.nLine + 1 ) + "  " + sLabel + aCall.sName
  );
  const fsStateForLink = ( aLink ) => {
    if( aLink.sReason !== null ){ return aLink.sReason;}
    return aLink.bStale ? "stale" : "current";
  };
  // @implements s-e6bz23
  // @implements s-b9q7x3
  // @tested-by #ut-cl8vd9
  // #im-b3922551
  const fsLineSidImplements = ( aRef ) => (
    fsPlace( aRef ) + fsRegion( aRef ) + "  " + aRef.sTarget
    + "  " + ( aRef.sReason === null ? "current" : aRef.sReason )
    + ( aRef.bTest ? "  test" : "" )
  );
  const fsSid = ( aModel, aStmt ) => {
    const vaLink = aModel.vaLink.filter(( aLink ) => aLink.sId === aStmt.sId );
    const vsLink = vaLink.length === 0
      ? [ "no link names " + aStmt.sId ]
      : vaLink.map(( aLink ) => (
        fsPlace( aLink ) + fsRegion( aLink ) + "  " + aLink.sId
        + "  " + fsStateForLink( aLink )
      ));
    const vsGuard = aModel.vaGuard
      .filter(( aGuard ) => aGuard.sId === aStmt.sId )
      .map(( aGuard ) => (
        fsPlace( aGuard ) + fsRegion( aGuard ) + "  " + aGuard.sId
        + "  " + fsStateForLink( aGuard ) + "  guard"
      ));
    const vsImplements = aModel.aLines.vaCodeRef
      .filter(( aRef ) => (
        aRef.sKind === "implements" && aRef.sTarget === aStmt.sId
      ))
      .map( fsLineSidImplements );
    return [
      fsPlace( aStmt ) + "  " + aStmt.sId + "  "
      + ( aStmt.bProbe ? "probe " : "" )
      + ( aStmt.bNotImplemented ? "not-yet-implemented " : "" )
      + aIndex.fsWords( aStmt.sText )
    ].concat( vsLink, vsGuard, vsImplements ).join( "\n" ) + "\n";
  };
  const fsStateForFollows = ( aFollows ) => {
    if( aFollows.sReason !== null ){ return aFollows.sReason;}
    return aFollows.bStale ? "stale" : "current";
  };
  const fvaFollowsNaming = ( aModel, aMarker ) => (
    aModel.aLines.vaFollows.filter(( aFollows ) => (
      aMarker.sId !== null && aFollows.sId === aMarker.sId
    ))
  );
  // @implements s-v5vfac
  // @tested-by #ut-pt6s7k
  // #im-415ebf82
  const fsViaShown = ( aMarker ) => aMarker.bViaPrompt ? " via=prompt" : "";
  const fbForAudience = ( aMarker, sFor ) => (
    ( aMarker.sFor || "" ).split( "," ).includes( sFor )
  );
  // @implements s-trjdbr
  // @implements s-1xpgsb
  // @implements s-3g9qus
  // @implements s-k4mfcb
  // @implements s-zi228u
  // @implements s-prcyne
  // @tested-by #ut-ec1ne6
  // @tested-by #ut-tyqgok
  // @tested-by #ut-756cm3
  // #im-f833ba5b
  const fsGuidance = ( aModel, vsArg ) => fvsLineGrouped(
    aIndex.fvaLineOfType( aModel, "g" ).filter(( aMarker ) => (
      vsArg.length < 3 || fbForAudience( aMarker, vsArg[ 2 ])
    )),
    ( aMarker ) => [
      "  " + aMarker.nLine + "  " + fsIdShown( aMarker ) + "  "
      + ( aMarker.sFor || "" ) + fsViaShown( aMarker ) + "  "
      + ( vsArg.length < 3 ? aIndex.fsWords( aMarker.sText ) : aMarker.sText )
    ].concat( vsArg.length >= 3 ? [] : fvaFollowsNaming( aModel, aMarker ).map((
      aFollows
    ) => (
      "    " + fsPlace( aFollows ) + "  " + fsStateForFollows( aFollows )
    )))
  ).map(( sLine ) => sLine + "\n" ).join( "" );
  // @implements s-w0n91e
  // #im-ab5a04c2
  // @tested-by #ut-0se9p8
  // @tested-by #ut-kb5a7c
  const fvsLineForCheck = ( aCheck ) => [
    "  " + aCheck.aMarker.nLine + "  " + fsIdShown( aCheck.aMarker )
    + "  " + aCheck.sStatus + "  "
    + ( aCheck.aRecordLast === null ? "-" : aCheck.aRecordLast.sDate )
    + "  Do: " + aCheck.sDo + "  Look for: " + aCheck.sLook
  ];
  // @implements s-xsbw7s
  // @implements s-rypq7c
  // #im-24d9ed42
  // @tested-by #ut-j9l043
  const fsInteractive = ( aModel ) => {
    const vaCheck = aModel.aLines.vaCheck.map(( aCheck ) => ({
      ...aCheck, sPath: aCheck.aMarker.sPath
    }));
    return fvsLineGrouped( vaCheck, fvsLineForCheck )
      .concat([
        "Interactive checks: "
        + vaCheck.filter(( aCheck ) => aCheck.sStatus === "passed" ).length
        + " passed of " + vaCheck.length,
        fsSectionProblem( aIndex.fvaProblemForChecks( vaCheck ))
      ]).join( "\n" ) + "\n";
  };
  // @implements s-3oxidy
  // #im-8fd161f3
  // @tested-by #ut-td7ejk
  const fsSuiteForPath = ( vaSuite, sPath ) => {
    const vsPart = sPath.split( "/" );
    const aSuite = vaSuite.find(( aSuiteT ) => aSuiteT.vsDir.some(( sDir ) => (
      fnPrefixMatched( vsPart, aIndex.fsPosix( sDir )) >= 0
    )));
    return aSuite === undefined ? "" : aSuite.sName;
  };
  // @implements s-xsusri
  // #im-1ee7de1b
  // @tested-by #ut-yhyozl
  const fbLinkCoversTest = ( aModel, aLink ) => aModel.vaCallTest.some((
    aCall
  ) => aCall.sPath === aLink.sPath
    && aLink.nRegionStart < aCall.nEnd && aLink.nRegionEnd > aCall.nStart);
  // @implements s-b21zr4
  // @implements s-zybg31
  // @implements s-1yuomz
  // #im-d8ca0fd9
  // @tested-by #ut-hpdbe6
  const fsCrossSuite = ( aModel, vsArg, aConfig ) => (
    aIndex.fvaStmtForModel( aModel )
      .map(( aStmt ) => ({
        aStmt,
        vaLink: aModel.vaLink.filter(( aLink ) => (
          aLink.aStmt === aStmt && fbLinkCoversTest( aModel, aLink )
        ))
      }))
      .filter(( aEntry ) => new Set(
        aEntry.vaLink.map(( aLink ) => fsSuiteForPath(
          aConfig.vaSuite, aLink.sPath
        ))
      ).size > 1 )
      .map(( aEntry ) => [
        fsPlace( aEntry.aStmt ) + "  " + aEntry.aStmt.sId
      ].concat(aEntry.vaLink.map(( aLink ) => "  " + fsPlace( aLink )))
        .join( "\n" ) + "\n" )
      .join( "" )
  );
  // @implements s-0ovkpr
  // @implements s-mp16u6
  // @implements s-nksahd
  // @tested-by #ut-6eu791
  // #im-52c5008b
  const fsProbes = ( aModel ) => aIndex.fvaStmtForModel( aModel )
    .filter(( aStmt ) => aStmt.bProbe )
    .map(( aStmt ) => [ fsPlace( aStmt ) + "  " + aStmt.sId ]
      .concat( aModel.vaCallTest
        .filter(( aCall ) => fbCallCoveredBy( aCall, aStmt ))
        .map(( aCall ) => "  " + fsLineForCall( aCall, "" )))
      .join( "\n" ) + "\n" )
    .join( "" );
  // @implements s-1f2z8r
  // @implements s-cid631
  // @implements s-qmf2lg
  // @tested-by #ut-uugpja
  // #im-4acfe41a
  const fsRoot = ( aModel, aStmt ) => {
    const vsSupersession = ( aModel.vaSupersession || []).flatMap(( aEntry ) => {
      if( aEntry.sOld === aStmt.sId ){
        return [ "superseded by  " + aEntry.sNew + "  "
          + fsPlace( aEntry.aNew ) ];
      }
      if( aEntry.sNew === aStmt.sId ){
        return [ "supersedes  " + aEntry.sOld + "  "
          + fsPlace( aEntry.aOld ) ];
      }
      return [];
    });
    const aRoot = aIndex.faRoots( aModel, aIndex.fasIdProved( aModel )).vaRoot
      .find(( aRootT ) => aRootT.aMarker === aStmt );
    const sRoot = aRoot === undefined
      ? fsPlace( aStmt ) + "  " + aStmt.sId + "  has no conclusions\n"
      : fvsLineForRoot( aRoot ).join( "\n" ) + "\n";
    return sRoot + vsSupersession.map(( sLine ) => sLine + "\n").join( "" );
  };
  // @implements s-nx9ksh
  // @implements s-lv9sfv
  // @tested-by #ut-72ff7n
  // #im-9e8d1c8c
  const fsSupersession = ( aModel, aMarker ) => {
    if( aMarker.sType !== "m" ){
      return aIndex.fsProblemForType( aMarker.sId, aMarker.sType );
    }
    const maNext = new Map(( aModel.vaSupersession || []).map(( aEntry ) => [
      aEntry.sOld, aEntry
    ]));
    const vaLine = [];
    const asSeen = new Set();
    let aAt = aMarker;
    while( !asSeen.has( aAt.sId )){
      asSeen.add( aAt.sId );
      const aNext = maNext.get( aAt.sId );
      if( aNext === undefined ){ break;}
      vaLine.push(
        aNext.sOld + "  " + fsPlace( aNext.aOld ) + "  superseded by  "
        + aNext.sNew + "  " + fsPlace( aNext.aNew )
      );
      aAt = aNext.aNew;
    }
    vaLine.push( "current motive: " + aAt.sId + "  " + fsPlace( aAt ));
    return vaLine.join( "\n" ) + "\n";
  };
  const fsLineForRecord = ( aRecord ) => (
    aRecord.sDate + "  " + aRecord.sVerdict + "  " + aRecord.sHash
    + ( aRecord.sNote ? "  " + aRecord.sNote : "" )
  );
  // @implements s-vh5sez
  // @implements s-4c6s2h
  // @implements s-67viow
  // @implements s-l1rarj
  // @implements s-ojtgvf
  // @implements s-cvfgqg
  // @tested-by #ut-r0mrzt
  // #im-9badcb18
  const afvsSidForType = {
    p: ( aModel, aMarker ) => aModel.aLines.vaTarget
      .filter(( aTarget ) => aTarget.aMarker === aMarker)
      .flatMap(( aTarget ) => [
        aTarget.sTarget + "  " + (
          aTarget.bForm ? aTarget.sReason || "resolves" : "malformed"
        )
      ].concat( aTarget.vsChildSpec.map(( sPath ) => "  child spec: " + sPath ))),
    d: ( aModel, aMarker ) => aModel.aLines.vaDefinition
      .filter(( aEntry ) => aEntry.aMarker === aMarker)
      .flatMap(( aEntry ) => [ "term: " + ( aEntry.sTerm || "" )]
        .concat( aEntry.vaUse.map( fsPlace ))),
    m: ( aModel, aMarker ) => fsRoot( aModel, aMarker ).trimEnd().split( "\n" ),
    i: ( aModel, aMarker ) => aModel.aLines.vaCheck
      .filter(( aCheck ) => aCheck.aMarker === aMarker)
      .flatMap(( aCheck ) => [ "status: " + aCheck.sStatus ]
        .concat( aCheck.vaRecord.map( fsLineForRecord ))),
    g: ( aModel, aMarker ) => fvaFollowsNaming( aModel, aMarker ).map((
      aFollows
    ) => fsPlace( aFollows ) + "  " + fsStateForFollows( aFollows ))
  };
  // @implements s-wrdbhk
  // @implements s-nc5n19
  // @tested-by #ut-9871ll
  // #im-6190a2a9
  const fsCandidates = ( aModel, aStmt ) => {
    const vsTermStmt = aIndex.fvsTermForText( aStmt.sTextIncluded );
    return aModel.vaCallTest
      .filter(( aCall ) => aCall.asOwner.has( aStmt.sPath ))
      .filter(( aCall ) => !aCall.vaStmtLinked.some(( aProved ) => (
        aProved.sId === aStmt.sId
      )))
      .map(( aCall ) => ({
        aCall,
        vsTerm: vsTermStmt.filter(( sTerm ) => (
          aCall.vsNameEnclosing.concat( aCall.sBody ).join( "\n" )
            .includes( sTerm )
        ))
      }))
      .map(( aScore ) => ({ ...aScore, zScore: aScore.vsTerm.length }))
      .filter(( aScore ) => aScore.zScore > 0 )
      .sort(( aA, aB ) => aB.zScore - aA.zScore
        || aA.aCall.sPath.localeCompare( aB.aCall.sPath )
        || aA.aCall.nLine - aB.aCall.nLine)
      .map(( aScore ) => (
        fsLineForCall( aScore.aCall, "" ) + "  score " + aScore.zScore
        + "  terms: " + aScore.vsTerm.join( "," ) + "\n"
      ))
      .join( "" );
  };
  // @implements s-o4q3m9
  // @tested-by #ut-0y5q72
  // #im-dd6da0d4
  const fsSidAny = ( aModel, aMarker ) => {
    if( aMarker.sType === "s" ){ return fsSid( aModel, aMarker );}
    return [
      fsPlace( aMarker ) + "  " + aMarker.sId + "  "
      + aIndex.asNameForType[ aMarker.sType ]
    ].concat(
      aMarker.sType === "i" ? afvsSidForType.p( aModel, aMarker ) : [],
      afvsSidForType[ aMarker.sType ]( aModel, aMarker )
    ).join( "\n" ) + "\n";
  };
  const afsQueryForFlag = {
    // @implements s-eel840
    // @implements s-9d7b4a
    // @tested-by #ut-lq4til
    // #im-6e8b8bb7
    "--hash": ( aModel, aStmt ) => aStmt.sHash + "\n",

    // @implements s-6gfnun
    // @tested-by #ut-ullync
    // #im-f5834136
    "--sid": fsSidAny,

    // @implements s-ti48q4
    // @tested-by #ut-hfsmmx
    // #im-c77b02f1
    "--candidates": fsCandidates,
    "--root": fsRoot,

    // @implements s-nx9ksh
    // @tested-by #ut-8v90ai
    // #im-a9b5c71e
    "--supersession": fsSupersession
  };
  const afsListForFlag = {
    "--cross-suite": fsCrossSuite,
    "--probes": fsProbes,
    "--interactive": fsInteractive,
    "--guidance": fsGuidance
  };

  return {
    ...aReport,
    aListUnresolved,
    aListMarkerBad,
    aListUnproved,
    aListLinkBad,
    aListStale,
    aListIncomplete,
    aListRootBad,
    aListRederive,
    aListFence,
    aListDangling,
    aListFollowsBad,
    aListNoCode,
    aListNoImplementation,
    aListStatusConflict,
    aListSupersessionBad,
    aListNoTestedBy,
    aListSideBad,
    aListTestIdentityBad,
    aListImplementationIdentityBad,
    aListObsBad,
    aListCitationDangling,
    aListCodeRefBad,
    vaListFence,
    fbAlways,
    fbIdAbsent,
    faGuardRefusalRules,
    vtListRefusing,
    fbListCounts,
    fbClean,
    fvsLineGrouped,
    fsCrossSuite,
    fsProbes,
    fsInteractive,
    fvsLineForCheck,
    fsGuidance,
    fsSid,
    fsSidAny,
    afsQueryForFlag,
    afsListForFlag,
    fsLineForCall,
    fsLineSidImplements,
    fsViaShown,
    fsSuiteForPath,
    fbLinkCoversTest,
    fsCandidates,
    fsRoot,
    fsSupersession,
    afvsSidForType
  };
};

module.exports = { faReportComposition };
