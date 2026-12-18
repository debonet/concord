"use strict";

const { fsPlace } = require( "./artifact-model-helpers.js" );

const faDiagnosticMarkerSectionFormatting = () => {
  // @implements s-8g5yno
  // @implements s-emmdvh
  // #im-5d94bd27
  // @tested-by #it-71xn8m
  // @tested-by #it-wgmsvs
  // @tested-by #it-4pf28d
  // @tested-by #it-yhdny5
  // @tested-by #ut-klsutz
  const fsIdShown = ( aMarker ) => aMarker.sId || "placeholder";
  const fsLineForMarker = ( aMarker ) => (
    fsPlace( aMarker ) + "  " + fsIdShown( aMarker )
    + ( aMarker.bNotImplemented ? "  not-yet-implemented" : "" )
  );

  return { fsIdShown, fsLineForMarker };
};

module.exports = { faDiagnosticMarkerSectionFormatting };
