"use strict";

const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const { fsRegion } = require( "./diagnostic-section-formatting.js" );
const { faDiagnosticMarkerSectionFormatting } = require(
  "./diagnostic-marker-section-formatting.js"
);

const faDiagnosticReferenceSectionFormatting = () => {
  const { fsLineForMarker } = faDiagnosticMarkerSectionFormatting();

  // @implements s-d8499h
  // @implements s-bnd041
  // @implements s-d2n4qy
  // @implements s-l8v5cx
  // @implements s-r3w7mp
  // #im-fa0e4f4b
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

  // @implements s-lo1pbt
  // @implements s-m4ahce
  // @implements s-d2n4qy
  // @implements s-r3w7mp
  // @implements s-bnd051
  // #im-a3dc2139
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
