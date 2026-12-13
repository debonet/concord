"use strict";

const { fsPlace } = require( "./spec-map-core-helpers.js" );

const faReportSections = ( a ) => {
  const { fsWords, fvsLineGrouped } = a;
  const fsNoteForRecord = ( aRecord ) => (
    typeof aRecord.sNote === "string" ? aRecord.sNote : ""
  );
  const rePartLabel = /^[a-z0-9-]+$/;
  const sTitleNoCode = "interactive checks with no implementation link";
  const sTitleProblem = "interactive checks with an open problem";

  const fsSection = ( sTitle, vsLine, c ) => (
    [ sTitle + " (" + ( c === undefined ? vsLine.length : c ) + "):" ]
      .concat( vsLine.map(( sLine ) => "  " + sLine ))
      .join( "\n" )
  );

  const fsRegion = ( aEntry ) => (
    aEntry.bEmptySourceRegion ? "  empty source region"
      : aEntry.nSourceStartLine === undefined ? ""
      : "  lines " + aEntry.nSourceStartLine + "-"
        + Math.max( aEntry.nSourceStartLine, aEntry.nSourceEndLine - 1 )
  );

  // @implements s-gpqy5p
  // #im-3315b9f9
  // @tested-by #it-54e11h
  // @tested-by #ut-q2mzc3
  const fsSectionUnproved = ( aMap ) => fsSection(
    "statements no test proves", aMap.vaUnproved.map( fsLineForUnproved )
  );

  // @implements s-35xfrz
  // #im-52763363
  // @tested-by #ut-gx9em9
  const fsSectionLegacyTestUnits = ( vaLegacyTestUnit ) => fsSection(
    "legacy location-based tested-by links",
    vaLegacyTestUnit.map(( aRef ) => fsPlace( aRef ) + fsRegion( aRef )
      + "  @tested-by " + aRef.sTarget )
  );

  // @implements s-tvuwev
  // #im-17a93ae3
  // @tested-by #ut-isi5vk
  const fvsSectionUnlinked = ( aMap ) => [
    fsSection(
      "test files with unlinked tests",
      aMap.vaUnlinkedFile.map(( aEntry ) => aEntry.sPath + "  " + aEntry.c )
    ),
    "Unlinked tests: " + aMap.cUnlinked + " of " + aMap.cTestRead
  ];

  // @implements s-7llevg
  // @implements s-n10cb0
  // @implements s-ctbylk
  // @implements s-d2n4qy
  // @implements s-l8v5cx
  // @implements s-r3w7mp
  // #im-fa0e4f4b
  // @tested-by #it-h2qwih
  // @tested-by #it-9hy0dv
  // @tested-by #it-mznspq
  // @tested-by #it-0g9wi5
  // @tested-by #ut-3uf5g1
  const fsGuardWord = ( aEntry ) => aEntry.bGuard ? " guard" : "";
  const fsDanglingGuidance = ( sReason, sTarget ) => (
    [ "no such statement", "no such target" ].includes( sReason )
      && sTarget?.startsWith( "s-" )
      ? "; inspect the original obligation, retarget only if it applies to a "
        + "current statement, or remove the unsupported relationship"
      : ""
  );

  const fsLineForBad = ( aEntry ) => (
    fsPlace( aEntry ) + fsRegion( aEntry ) + "  "
    + aEntry.sText + " " + fsGuardWord( aEntry )
    + " (" + aEntry.sReason + ")"
    + fsDanglingGuidance( aEntry.sReason, aEntry.sId )
  );

  // @implements s-0yoabr
  // @implements s-fsp1a2
  // #im-3a306583
  // @tested-by #ut-yglvik
  // @tested-by #it-0dik4l
  // @tested-by #it-x36pkz
  const fsLineForUnbacked = ( aGuard ) => (
    fsPlace( aGuard ) + fsRegion( aGuard ) + "  " + aGuard.sId
    + "  " + aGuard.aStmt.sPath
  );

  // @implements s-8g5yno
  // @implements s-emmdvh
  // #im-e6860607
  // @tested-by #ut-fbtifu
  // @tested-by #it-71xn8m
  const fsLineForUnproved = ( aStmt ) => (
    aStmt.sId + ( aStmt.bNotImplemented ? "  not-yet-implemented" : "" )
    + "  " + fsPlace( aStmt )
  );

  const fsLineForIncomplete = ( aEntry ) => aEntry.sLine;

  // @implements s-du4nns
  // #im-0fc64430
  // @tested-by #it-n8crnv
  // @tested-by #ut-agfber
  const fsLineForFence = ( aEntry ) => fsPlace( aEntry ) + "  " + aEntry.sText;

  // @implements s-3pkw1n
  // #im-3791b38d
  // @tested-by #ut-a2r5yt
  // @tested-by #it-sasp7a
  // @tested-by #it-t1e0hg
  // @tested-by #it-vepkio
  // @tested-by #it-wxi8qo
  // @tested-by #it-h84tw1
  // @tested-by #it-d7phtz
  // @tested-by #it-anttxs
  const fvsSectionOwner = ( aMap ) => [
    fsSection( "test files with no owner line", aMap.vsPathNoOwner ),
    fsSection(
      "owner lines that do not resolve", aMap.vaUnresolved.map( fsLineForBad )
    )
  ];

  // @implements s-ctbylk
  // #im-b924c985
  // @tested-by #it-mznspq
  // @tested-by #it-0g9wi5
  // @tested-by #ut-lvfz9h
  const fsLineStaleWith = ( aLink, sSpec ) => (
    fsPlace( aLink ) + "  "
    + fsRegion( aLink ) + "  "
    + fsIdForLink( aLink ) + sSpec
    + ( aLink.sId?.startsWith( "s-" )
      ? "  legacy stamped specification link; remove the hash suffix"
      : "  recorded " + aLink.sHash + "  current " + aLink.aStmt.sHash )
  );

  const fsLineStale = ( aLink ) => fsLineStaleWith( aLink, "" );

  // @implements s-5vv5ht
  // #im-337b8ba8
  // @tested-by #it-ti5uob
  // @tested-by #ut-ypq3jz
  const fsLineStaleSibling = ( aLink ) => (
    fsLineStaleWith( aLink, "  " + aLink.aStmt.sPath )
  );

  // @implements s-5vv5ht
  // #im-f6a07bc7
  // @tested-by #it-ti5uob
  // @tested-by #ut-pphvbr
  const fvsSectionStaleSibling = ( aMap ) => (
    aMap.bScoped
      ? [
        fsSection(
          "other specs' stale links in this spec's test files",
          aMap.vaStaleSibling.map( fsLineStaleSibling )
        )
      ]
      : []
  );

  // @implements s-emmdvh
  // #im-7ba7337b
  // @tested-by #it-71xn8m
  // @tested-by #it-wgmsvs
  // @tested-by #it-fcd4cr
  // @tested-by #it-zx549b
  // @tested-by #it-n8crnv
  // @tested-by #it-ivbhsh
  // @tested-by #it-xlxix8
  // @tested-by #it-4pf28d
  // @tested-by #it-cq6dwi
  // @tested-by #it-yhdny5
  // @tested-by #it-pyh7p0
  // @tested-by #ut-1drhfn
  const fvsSectionStmt = ( aMap ) => [
    fsSection(
      "malformed markers and duplicate ids", aMap.vaMarkerBad.map( fsLineForBad )
    ),
    fsSectionUnproved( aMap ),
    fsSection(
      "link lines that do not resolve", aMap.vaLinkBad.map( fsLineForBad )
    ),
    fsSection( "stale links", aMap.vaStale.map( fsLineStale )),
    fsSection(
      "completeness failures", aMap.vaIncomplete.map( fsLineForIncomplete )
    ),
    fsSection(
      "removable owner lines",
      aMap.vaRemovable.map(( aEntry ) => fsPlace( aEntry ) + "  " + aEntry.sText )
    ),
    fsSection(
      "placeholders",
      aMap.vaPlaceholder.map(( aMarker ) => (
        fsPlace( aMarker ) + "  " + fsWords( aMarker.sText )
      ))
    ),
    fsSection( "unclosed fences", aMap.vaFenceUnclosed.map( fsLineForFence )),
    fsSection(
      // @implements s-0yoabr
      // #im-c0d8a468
      // @tested-by #it-0dik4l
      // @tested-by #it-x36pkz
      // @tested-by #it-pyh7p0
      // @tested-by #ut-gjzui1
      "unbacked guard lines", aMap.vaUnbacked.map( fsLineForUnbacked )
    )
  ];

  const fsIdForLink = ( aLink ) => aLink.sId + fsGuardWord( aLink );

  const fsIdShown = ( aMarker ) => aMarker.sId || "placeholder";

  // @implements s-efoflb
  // #im-9e381cb8
  // @tested-by #it-drbjys
  // @tested-by #ut-7c0lwv
  const fsSurfaceShown = ( aMarker ) => (
    aMarker.sSurface !== null && rePartLabel.test( aMarker.sSurface )
      ? "  surface=" + aMarker.sSurface
      : ""
  );

  // @implements s-fm2sqk
  // @implements s-qmf2lg
  // @implements s-efoflb
  // #im-68baf621
  // @tested-by #it-ae4gs6
  // @tested-by #it-drbjys
  // @tested-by #ut-tvm0a2
  const fvsLineForRoot = ( aRoot ) => (
    [ fsPlace( aRoot.aMarker ) + "  " + fsIdShown( aRoot.aMarker ) ]
      .concat( aRoot.vaConclusion.map(( aC ) => (
        "  " + fsPlace( aC.aMarker ) + "  " + fsIdShown( aC.aMarker )
        + fsSurfaceShown( aC.aMarker ) + "  "
        + ( aC.bSatisfied ? "satisfied" : "unsatisfied" )
      )))
      .concat([ "  " + (
        aRoot.bCovered
          ? "covered"
          : aRoot.cSatisfied + " of " + aRoot.vaConclusion.length + " satisfied"
      )])
  );

  // @implements s-8zgyjt
  // #im-18e308ac
  // @tested-by #it-nsyabp
  // @tested-by #ut-4vdy5k
  // @tested-by #ut-vdi9g2
  const fvsLineForArch = ( vaArch ) => fvsLineGrouped( vaArch, ( aArch ) => [
    "  " + aArch.aMarker.nLine + "  " + fsIdShown( aArch.aMarker ) + "  "
    + fsWords( aArch.aMarker.sText )
    + ( aArch.vsRef.length === 0 ? "" : "  beside " + aArch.vsRef.join( ", " ))
  ]);

  const fsSectionArch = ( vaArch ) => fsSection(
    "statements rooted in arch", fvsLineForArch( vaArch ), vaArch.length
  );

  // @implements s-88vyl6
  // #im-62947bfe
  // @tested-by #it-6gw50b
  // @tested-by #ut-ju1bvx
  const fsLineForRefEntry = ( aEntry ) => (
    fsPlace( aEntry.aMarker ) + "  " + fsIdShown( aEntry.aMarker ) + "  root "
    + ( aEntry.aRef.sId || aEntry.aRef.sRef )
  );

  // @implements s-rnxbde
  // #im-bdc03533
  // @tested-by #it-4xsrvz
  // @tested-by #ut-kuxlty
  const fsLineForRederive = ( aEntry ) => (
    aEntry.aRef.aTarget.sType === "s"
      ? fsLineForRefEntry( aEntry )
        + "  legacy stamped specification root; remove the hash suffix"
      : fsLineForRefEntry( aEntry ) + "  recorded " + aEntry.aRef.sStamp
        + "  current " + aEntry.aRef.aTarget.sHash
  );

  // @implements s-cn2j53
  // @implements s-8zgyjt
  // @implements s-rnxbde
  // @implements s-88vyl6
  // @implements s-fm2sqk
  // @implements s-qmf2lg
  // @implements s-ickx1f
  // #im-4d189900
  // @tested-by #it-ptykpo
  // @tested-by #it-ae4gs6
  // @tested-by #it-drbjys
  // @tested-by #it-nsyabp
  // @tested-by #it-4xsrvz
  // @tested-by #it-6gw50b
  // @tested-by #it-9rreph
  // @tested-by #ut-v1p4op
  const fvsSectionRoot = ( aMap ) => [
    fsSection( "malformed root lists", aMap.vaRootBad.map( fsLineForBad )),
    fsSection(
      "roots", aMap.vaRoot.flatMap( fvsLineForRoot ), aMap.vaRoot.length
    ),
    fsSectionArch( aMap.vaArch ),
    fsSection(
      "re-derive: stale root references", aMap.vaRederive.map( fsLineForRederive )
    ),
    fsSection(
      "unstamped root references", aMap.vaUnstamped.map( fsLineForRefEntry )
    )
  ];

  // @implements s-bmkxya
  // #im-aa93ef5a
  // @tested-by #it-rf1p53
  // @tested-by #ut-r7ervr
  const fsLineForFollows = ( aFollows ) => (
    fsPlace( aFollows ) + "  " + aFollows.sId + "  " + (
      aFollows.sReason === null
        ? "stale  recorded " + aFollows.sHash + "  current "
          + aFollows.aLine.sHash
        : "(" + aFollows.sReason + ")"
    )
  );

  // @implements s-8g5yno
  // @implements s-emmdvh
  // #im-5d94bd27
  // @tested-by #it-71xn8m
  // @tested-by #it-wgmsvs
  // @tested-by #it-4pf28d
  // @tested-by #it-yhdny5
  // @tested-by #ut-klsutz
  const fsLineForMarker = ( aMarker ) => (
    fsPlace( aMarker ) + "  " + fsIdShown( aMarker )
    + ( aMarker.bNotImplemented ? "  not-yet-implemented" : "" )
  );

  // @implements s-gueyj8
  // @implements s-d2n4qy
  // @implements s-r3w7mp
  // @implements s-efa04a
  // #im-a3dc2139
  // @tested-by #it-hwfuk6
  // @tested-by #ut-sand3y
  const fsLineForDangling = ( aTarget ) => (
    fsLineForMarker( aTarget.aMarker ) + " " + aTarget.sRelationship + " "
    + aTarget.sTarget + "  (" + aTarget.sReason + ")"
    + fsDanglingGuidance( aTarget.sReason, aTarget.sTarget )
  );

  // @implements s-g5pdw8
  // #im-c935736f
  // @tested-by #it-casgad
  // @tested-by #ut-gv2aw9
  const fsLineForObsoleteSpec = ( aEntry ) => (
    fsPlace( aEntry ) + "  " + aEntry.sId
    + "  derives from superseded motive(s) "
    + aEntry.vaSupersededMotive.join( ", " )
  );

  // @implements s-ocpfpw
  // #im-3f638c77
  // @tested-by #it-frhmea
  // @tested-by #ut-ai7v6z
  const fsLineForNoCode = ( aCheck ) => fsLineForMarker( aCheck.aMarker );
  // @implements s-tghouh
  // @implements s-d2n4qy
  // @implements s-r3w7mp
  // @implements s-d4m8y2
  // @implements s-e7n2k5
  // #im-0ef1128b
  // @tested-by #it-jzl074
  // @tested-by #ut-ejcmpj
  const fsLineForCodeRef = ( aRef ) => (
    fsPlace( aRef ) + fsRegion( aRef ) + "  "
    + aRef.sText.replace( /(s-[a-z0-9]{6})@[a-f0-9]{7}/g, "$1" )
    + " (" + aRef.sReason + ")"
    + fsDanglingGuidance( aRef.sReason, aRef.sTarget )
  );
  // @implements s-8qhv2d
  // #im-5e6f7965
  // @tested-by #ut-2jk30n
  const fsLineForSide = ( aSide ) => aSide.sPath + "  (" + aSide.sState + ")";

  // @implements s-v7ww36
  // #im-22f1c44e
  // @tested-by #ut-glzv6w
  const fsSectionSideFiles = ( vaSideBad ) => fsSection(
    "side files that are not read", vaSideBad.map( fsLineForSide )
  );

  // @implements s-m5k9wy
  // @implements s-tghouh
  // @implements s-erendz
  // @implements s-gueyj8
  // @implements s-wc98ss
  // @implements s-263wnp
  // @implements s-bmkxya
  // @implements s-i6rjuw
  // @implements s-sw5amm
  // @implements s-e6klm5
  // @implements s-mn5and
  // @implements s-2vgnq6
  // @implements s-p5s17p
  // @implements s-es3q0i
  // @implements s-ykjtns
  // #im-d05a1791
  // @tested-by #it-hwfuk6
  // @tested-by #it-snokg5
  // @tested-by #it-93ufpm
  // @tested-by #it-u09qph
  // @tested-by #it-rf1p53
  // @tested-by #it-g64rwx
  // @tested-by #it-abwy00
  // @tested-by #it-ghfc68
  // @tested-by #it-23tlbh
  // @tested-by #it-54e11h
  // @tested-by #it-1fmsk6
  // @tested-by #it-h4pe1s
  // @tested-by #ut-2xqlls
  const sTitleRuling = "rulings outside motives";
  const fvsSectionLines = ( aMap ) => [
    fsSection( "invalid motive supersession entries", aMap.vaSupersessionBad.map( fsLineForBad )),
    fsSection( "specifications derived from superseded motives", aMap.vaObsoleteSpec.map( fsLineForObsoleteSpec )),
    fsSection( "dangling targets", aMap.vaDangling.map( fsLineForDangling )),
    fsSection( "unused definitions", aMap.vaUnused.map(( aEntry ) => (
      fsLineForMarker( aEntry.aMarker ) + "  " + aEntry.sTerm
    ))),
    fsSection( "underived motives", aMap.vaUnderived.map(( aMarker ) => (
      fsLineForMarker( aMarker ) + "  " + fsWords( aMarker.sText )
    ))),
    fsSection(
      sTitleRuling,
      aMap.vaRuling.map(( aRuling ) => fsPlace( aRuling ) + "  " + aRuling.sWhat )
    ),
    fsSection(
      "guidance references that do not resolve or are stale",
      aMap.vaFollowsBad.map( fsLineForFollows )
    ),
    fsSection(
      "guidance no reference names", aMap.vaUncited.map( fsLineForMarker )
    ),
    fsSection( sTitleNoCode, aMap.vaNoCode.map( fsLineForNoCode )),
    fsSection( "statements with no implementation link", aMap.vaNoImplementation.map( fsLineForMarker )),
    fsSection( "not-yet-implemented status conflicts", aMap.vaStatusConflict.map(( aEntry ) => (
      fsLineForMarker( aEntry.aMarker ) + "  implemented by "
      + Array.from( new Set( aEntry.vaRef.map(( aRef ) => (
        aRef.sPathCode || aRef.sPath
      )))).join( ", " )
    ))),
    fsSection( "implementation files with no test link", aMap.vaNoTestedBy.map(( aFile ) => aFile.sPath )),
    fsSection(
      "implementation regions without a unit-test link",
      aMap.vaNoTestUnit.map(( aRef ) => fsPlace( aRef ) + fsRegion( aRef )
        + "  @implements " + aRef.sId )
    ),
    fsSection(
      "file-wide code relationships",
      aMap.vaFileWide.map(( aRef ) => fsPlace( aRef ) + fsRegion( aRef )
        + "  @" + aRef.sKind + " " + aRef.sTarget )
    ),
    // @implements s-s5f1o3
    // #im-c0adcf41
    // @tested-by #ut-gwuj37
    fsSection(
      "legacy file-only tested-by links",
      aMap.vaLegacyTestedBy.map(( aRef ) => fsPlace( aRef ) + fsRegion( aRef )
        + "  @tested-by " + aRef.sTestPath )
    ),
    fsSectionLegacyTestUnits( aMap.vaLegacyTestUnit ),
    fsSection(
      "test identity marker problems",
      aMap.vaTestIdentityBad.map(( aEntry ) => (
        aEntry.sPath + ":" + aEntry.nLine + "  " + aEntry.sProblem
      ))
    ),
    fsSection(
      "implementation-group identity marker problems",
      aMap.vaImplementationIdentityBad.map(( aEntry ) => (
        aEntry.sPath + ":" + aEntry.nLine + "  " + aEntry.sProblem
      ))
    ),
    fsSection( "malformed, unresolved or stale code references", aMap.vaCodeRefBad.map( fsLineForCodeRef )),
    fsSectionSideFiles( aMap.vaSideBad ),
    fsSectionProblem( aMap.vaProblem )
  ];

  // @implements s-s8an6z
  // @tested-by #it-c0gq7z
  // @tested-by #ut-ybkre3
  // #im-ea8e4d05
  const fsLineForProblem = ( aProblem ) => {
    const sNote = fsNoteForRecord( aProblem.aRecord );
    return fsLineForMarker( aProblem.aMarker ) + "  "
      + aProblem.aRecord.sVerdict + "  " + aProblem.aRecord.sDate
      + ( sNote === "" ? "" : "  " + sNote );
  };

  // @implements s-s8an6z
  // #im-6bbf1076
  // @tested-by #it-c0gq7z
  // @tested-by #ut-jus78v
  const fsSectionProblem = ( vaProblem ) => fsSection(
    sTitleProblem, vaProblem.map( fsLineForProblem )
  );

  // @implements s-99gqqj
  // @implements s-m4ejnc
  // @implements s-cz0mnp
  // @implements s-q5c85w
  // @tested-by #ut-ipeuz3
  // #im-bfb7fe40
  const fsLineOf = ( aEntry ) => aEntry.sLine;

  const fvsSectionObs = ( aMap ) => (
    aMap.bObs
      ? [
        fsSection(
          "malformed observation entries", aMap.vaObsBad.map( fsLineOf )
        ),
        fsSection(
          "dangling observation citations",
          aMap.vaCitationDangling.map( fsLineOf )
        ),
        fsSection( "observations", aMap.vsLineObs, aMap.vaObs.length ),
        aMap.sLineObsCount,
        fsSection(
          "observation-like text in rules files", aMap.vaObsLike.map( fsLineOf )
        )
      ]
      : []
  );

  const faMarkerOf = ( aEntry ) => aEntry.aMarker;

  return { faMarkerOf, fsGuardWord, fsIdForLink, fsIdShown, fsLineForBad, fsLineForCodeRef, fsLineForDangling, fsLineForFence, fsLineForFollows, fsLineForIncomplete, fsLineForMarker, fsLineForNoCode, fsLineForObsoleteSpec, fsLineForProblem, fsLineForRederive, fsLineForRefEntry, fsLineForSide, fsLineForUnbacked, fsLineForUnproved, fsLineOf, fsLineStale, fsLineStaleSibling, fsLineStaleWith, fsPlace, fsRegion, fsSection, fsSectionArch, fsSectionLegacyTestUnits, fsSectionProblem, fsSectionSideFiles, fsSectionUnproved, fsSurfaceShown, fvsLineForArch, fvsLineForRoot, fvsSectionLines, fvsSectionObs, fvsSectionOwner, fvsSectionRoot, fvsSectionStaleSibling, fvsSectionStmt, fvsSectionUnlinked, sTitleNoCode, sTitleProblem, sTitleRuling };
};

module.exports = { faReportSections };
