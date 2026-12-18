"use strict";

const { fsSection } = require( "./diagnostic-section-formatting.js" );
const { faDiagnosticStaleLinkFormatting } = require(
  "./diagnostic-stale-link-formatting.js"
);

const faDiagnosticStaleSiblingSections = () => {
  const { fsLineStaleWith } = faDiagnosticStaleLinkFormatting();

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

  return { fsLineStaleSibling, fvsSectionStaleSibling };
};

module.exports = { faDiagnosticStaleSiblingSections };
