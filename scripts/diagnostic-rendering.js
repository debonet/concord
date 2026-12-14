"use strict";

// @implements s-eboekv
// @implements s-nvm4py
// @tested-by #ut-hw56ie
// #im-90d0d584
const fsReport = ({
  fvsSectionOwner, fvsSectionStmt, fvsSectionStaleSibling, fvsSectionRoot,
  fvsSectionLines, fvsSectionObs, fvsSectionUnlinked
}) => ( aMap ) => fvsSectionOwner( aMap ).concat(
  fvsSectionStmt( aMap ),
  fvsSectionStaleSibling( aMap ),
  fvsSectionRoot( aMap ),
  fvsSectionLines( aMap ),
  fvsSectionObs( aMap ),
  fvsSectionUnlinked( aMap ),
  [
    ( aMap.vaStmt.length - aMap.vaUnproved.length ) + " of "
    + aMap.vaStmt.length + " statements proved by a test"
  ]
).join( "\n" ) + "\n";

module.exports = { fsReport };
