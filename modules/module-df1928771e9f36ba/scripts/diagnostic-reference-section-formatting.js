"use strict";

const { fsPlace } = require( "../artifact-model/scripts/artifact-model-helpers.js" );
const { fsRegion } = require( "./diagnostic-section-formatting.js" );
const { faDiagnosticMarkerSectionFormatting } = require(
  "./diagnostic-marker-section-formatting.js"
);

const faDiagnosticReferenceSectionFormatting = () => {
  const { fsLineForMarker } = faDiagnosticMarkerSectionFormatting();

  // @implements s-n10cb0
  // @implements s-ctbylk
  // @implements s-d2n4qy
  // @implements s-l8v5cx
  // @implements s-r3w7mp
  // #im-fa0e4f4b
  // @tested-by #it-h2qwih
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

  const fsLineForIncomplete = ( aEntry ) => aEntry.sLine;
  const fsIdForLink = ( aLink ) => aLink.sId + fsGuardWord( aLink );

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

  return {
    fsDanglingGuidance,
    fsGuardWord,
    fsIdForLink,
    fsLineForBad,
    fsLineForDangling,
    fsLineForIncomplete
  };
};

module.exports = { faDiagnosticReferenceSectionFormatting };
