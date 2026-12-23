"use strict";

const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const { fsRegion } = require( "./diagnostic-section-formatting.js" );
const { faDiagnosticMarkerDanglingSections } = require(
  "./diagnostic-marker-dangling-sections.js"
);

const faDiagnosticStaleLinkFormatting = () => {
  const { fsGuardWord, fsIdForLink } =
    faDiagnosticMarkerDanglingSections();

  // @implements s-bnd041
  // @implements s-bnd009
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

  return { fsLineStale, fsLineStaleWith };
};

module.exports = { faDiagnosticStaleLinkFormatting };
