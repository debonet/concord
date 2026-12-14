"use strict";

const { faReportSections } = require( "./diagnostic-sections.js" );
const { fsWords } = require( "./source-text-utilities.js" );

// @implements s-trjdbr
// @tested-by #ut-fsz3da
// #im-72b3ba9e
const fvsLineGrouped = ( vaEntry, fvsLine ) => vaEntry.flatMap((
  aEntry, n
) => (
  n === 0 || vaEntry[ n - 1 ].sPath !== aEntry.sPath ? [ aEntry.sPath ] : []
).concat( fvsLine( aEntry )));

const faReportComposition = () => {
  // @implements s-k4md8p
  // @implements s-ua0rth
  // @implements s-76jlkx
  // @tested-by #ut-5ynag2
  // #im-f07e7c89
  const aReport = faReportSections({
    fsWords,
    fvsLineGrouped
  });
  const {
    faMarkerOf, fsGuardWord, fsIdForLink, fsLineForBad,
    fsLineForCodeRef, fsLineForDangling, fsLineForFence, fsLineForFollows,
    fsLineForIncomplete, fsLineForMarker, fsLineForNoCode,
    fsLineForObsoleteSpec, fsLineForProblem, fsLineForRederive,
    fsLineForRefEntry, fsLineForSide, fsLineForUnbacked, fsLineForUnproved,
    fsLineOf, fsLineStale, fsSection,
    fsSectionSideFiles, fsSectionUnproved,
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
  // @implements s-es3q0i
  // @implements s-i6rjuw
  // @tested-by #ut-av6khh
  // #im-ee0c10e1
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
  // @implements s-3jeh04
  // @implements s-xx7u73
  // @tested-by #ut-d6r4ja
  // #im-3b10d2b7
  const aListUnitTestStructureBad = {
    nList: 40,
    sKey: "vaUnitTestStructureBad",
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
  // @implements s-o2x8cs
  // @tested-by #ut-h0n8kz
  // #im-f9be9dd3
  const fbAlways = () => true;
  // @implements s-o2x8cs
  // @tested-by #ut-z63wva
  // #im-1b360c22
  const fbIdAbsent = ( aEntry ) => aEntry.bIdAbsent;
  // @implements s-e2221f
  // @tested-by #ut-i86e2z
  // #im-6334e689
  const faGuardRefusalRules = () => [
    [ aListLinkBad, fbIdAbsent ], [ aListStale, fbAlways ]
  ];
  // @implements s-o2x8cs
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
    [ aListUnitTestStructureBad, fbAlways ],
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
    aListUnitTestStructureBad,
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
    fvsLineGrouped
  };
};

module.exports = { faReportComposition };
