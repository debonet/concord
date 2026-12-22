"use strict";

const { fsPlace } = require( "../artifact-model/scripts/artifact-model-helpers.js" );
const { fsRegion, fsSection } = require( "./diagnostic-section-formatting.js" );

const faTestCodeCoverageSections = ({ fsLineForMarker, fsLineForBad }) => {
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

  // @implements s-77c431
  // @implements s-emmdvh
  // #im-e6860607
  // @tested-by #ut-fbtifu
  // @tested-by #it-71xn8m
  const fsLineForUnproved = ( aStmt ) => (
    aStmt.sId + ( aStmt.bNotImplemented ? "  not-yet-implemented" : "" )
    + "  " + fsPlace( aStmt )
  );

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

  // @implements s-ocpfpw
  // #im-3f638c77
  // @tested-by #it-frhmea
  // @tested-by #ut-ai7v6z
  const fsLineForNoCode = ( aCheck ) => fsLineForMarker( aCheck.aMarker );

  return {
    fvsSectionOwner, fvsSectionUnlinked, fsLineForNoCode,
    fsLineForUnbacked, fsLineForUnproved, fsSectionLegacyTestUnits,
    fsSectionUnproved
  };
};

module.exports = { faTestCodeCoverageSections };
