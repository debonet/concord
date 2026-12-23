"use strict";

const { fsSection } = require( "./diagnostic-section-formatting.js" );
const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );

const faStatementSections = ({ fsWords, fvsLineGrouped, aReference, aCoverage,
  fsLineForFence }) => {
  // @implements s-emmdvh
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
  // #im-7ba7337b
  const fvsSectionStmt = ( aMap ) => [
    fsSection(
      "malformed markers and duplicate ids", aMap.vaMarkerBad.map( aReference.fsLineForBad )
    ),
    aCoverage.fsSectionUnproved( aMap ),
    fsSection(
      "link lines that do not resolve", aMap.vaLinkBad.map( aReference.fsLineForBad )
    ),
    fsSection( "stale links", aMap.vaStale.map( aReference.fsLineStale )),
    fsSection(
      "completeness failures", aMap.vaIncomplete.map( aReference.fsLineForIncomplete )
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
      "unbacked guard lines", aMap.vaUnbacked.map( aCoverage.fsLineForUnbacked )
    )
  ];

  return { fvsSectionStmt };
};

module.exports = { faStatementSections };
