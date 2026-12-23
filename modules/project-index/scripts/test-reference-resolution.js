"use strict";

const { faLineForId } = require( "./artifact-target-resolution.js" );
const { fbLegacySpecificationLinkHashes } = require(
  "../../artifact-model/scripts/specification-link-policy.js"
);
const { fsReasonForLink } = require( "./test-reference-reason.js" );

// @implements s-nw4u9n
// @implements s-c9xoyo
// @implements s-bnd008
// @implements s-iml1z7
// @implements s-efa04a
// @implements s-9up8ca
// @implements s-b8m4q1
// @implements s-2e7f59
// @implements s-7a11b1
// @implements s-yltboo
// @tested-by #it-3vgho2
// @tested-by #it-sggtec
// @tested-by #ut-e3fvkv
// @tested-by #ut-cba62s
// @tested-by #ut-5p4n8r
// #im-f85f3fe5
const faLinkResolved = ( aLink, sPath, aIndex ) => {
  const sReason = fsReasonForLink( aLink, aIndex );
  const aStmt = sReason === null
    ? aIndex.avaMarkerForId.get( aLink.sId )[ 0 ]
    : null;
  return {
    ...aLink,
    sPath,
    sReason,
    aStmtNamed: aStmt,
    aStmt,
    bStale: aStmt !== null && aLink.sHash !== ""
      && aStmt.sHash !== aLink.sHash
      && ( !aLink.sId?.startsWith( "s-" )
        || fbLegacySpecificationLinkHashes()),
    bIdAbsent: aLink.bWell && !aIndex.avaMarkerForId.has( aLink.sId )
  };
};

module.exports = { faLinkResolved };
