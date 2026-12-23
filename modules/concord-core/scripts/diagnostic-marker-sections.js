"use strict";

const { fsSection } = require( "./diagnostic-section-formatting.js" );
const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );

const faMarkerSections = ({ fsLineForBad, fsLineForCodeRef, fsLineForMarker,
  fsLineForObsoleteSpec, fsLineForDangling, aRoot, aGuidance, fsLineForNoCode,
  fvsSectionNoTestUnit,
  fvsSectionFileWide, fvsSectionLegacyTestedBy, aCoverage,
  fvsSectionTestIdentityBad, fsSectionSideFiles, fsSectionProblem, sTitleNoCode }) => {
  // @implements s-m5k9wy
  // @implements s-wc98ss
  // @implements s-263wnp
  // @tested-by #ut-3bnxxj
  // #im-d05a1791
  const fvsSectionLines = ( aMap ) => [
    fsSection(
      "invalid motive supersession entries",
      aMap.vaSupersessionBad.map( fsLineForBad )
    ),
    fsSection(
      "specifications derived from superseded motives",
      aMap.vaObsoleteSpec.map( fsLineForObsoleteSpec )
    ),
    fsSection(
      "dangling targets", aMap.vaDangling.map( fsLineForDangling )
    ),
    fsSection( "unused definitions", aMap.vaUnused.map(( aEntry ) => (
      fsLineForMarker( aEntry.aMarker ) + "  " + aEntry.sTerm
    ))),
    ...aRoot.fvsSectionUnderived( aMap ),
    fsSection(
      "rulings outside motives",
      aMap.vaRuling.map(( aRuling ) => fsPlace( aRuling ) + "  " + aRuling.sWhat )
    ),
    ...aGuidance.fvsSectionGuidance( aMap ),
    fsSection( sTitleNoCode, aMap.vaNoCode.map( fsLineForNoCode )),
    fsSection(
      "statements with no implementation link",
      aMap.vaNoImplementation.map( fsLineForMarker )
    ),
    fsSection( "not-yet-implemented status conflicts", aMap.vaStatusConflict.map(( aEntry ) => (
      fsLineForMarker( aEntry.aMarker ) + "  implemented by "
      + Array.from( new Set( aEntry.vaRef.map(( aRef ) => (
        aRef.sPathCode || aRef.sPath
      )))).join( ", " )
    ))),
    fsSection(
      "implementation files with no test link",
      aMap.vaNoTestedBy.map(( aFile ) => aFile.sPath)
    ),
    ...fvsSectionNoTestUnit( aMap ),
    ...fvsSectionFileWide( aMap ),
    ...fvsSectionLegacyTestedBy( aMap ),
    aCoverage.fsSectionLegacyTestUnits( aMap.vaLegacyTestUnit ),
    ...fvsSectionTestIdentityBad( aMap ),
    fsSection(
      "implementation-group identity marker problems",
      aMap.vaImplementationIdentityBad.map(( aEntry ) => (
        aEntry.sPath + ":" + aEntry.nLine + "  " + aEntry.sProblem
      ))
    ),
    fsSection(
      "malformed, unresolved or stale code references",
      aMap.vaCodeRefBad.map( fsLineForCodeRef )
    ),
    fsSectionSideFiles( aMap.vaSideBad ),
    fsSectionProblem( aMap.vaProblem )
  ];

  return { fvsSectionLines };
};

module.exports = { faMarkerSections };
