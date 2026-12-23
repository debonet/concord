"use strict";

const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const { fsRegion } = require( "./diagnostic-section-formatting.js" );
const { faDiagnosticMarkerDanglingSections } = require(
  "./diagnostic-marker-dangling-sections.js"
);

const faDiagnosticCodeReferenceSections = () => {
  const { fsDanglingGuidance } = faDiagnosticMarkerDanglingSections();

// @implements s-bnd068
// #im-c9f30ad5
  // @tested-by #ut-ejcmpj
  // @implements s-d2n4qy
  // @implements s-r3w7mp
  // @implements s-d4m8y2
  // @implements s-e7n2k5
  // @implements s-tghouh
  // @implements s-16fklq
  // #im-0ef1128b
  // @tested-by #ut-2w7km9
  // @tested-by #ut-f10c9a
  const fsLineForCodeRef = ( aRef ) => (
    fsPlace( aRef ) + fsRegion( aRef ) + "  "
    + aRef.sText.replace( /(s-[a-z0-9]{6})@[a-f0-9]{7}/g, "$1" )
    + " (" + aRef.sReason + ")"
    + fsDanglingGuidance( aRef.sReason, aRef.sTarget )
  );

  return { fsLineForCodeRef };
};

module.exports = { faDiagnosticCodeReferenceSections };
