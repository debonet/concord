"use strict";

const { faLineForId, fsReasonForFound } = require(
  "./artifact-target-resolution.js"
);
const { fbLegacySpecificationLinkHashes } = require(
  "../../artifact-model/scripts/specification-link-policy.js"
);
const { fsReasonForTestTargetType } = require(
  "./test-target-type-reason.js"
);

const sReasonPartLink = (
  "part link: --split-parts splits it into derived statements"
);

// @implements s-i6cch2
// @implements s-dnhtza
// @implements s-c0f8db
// @tested-by #it-mznspq
// @tested-by #ut-8s0808
// @tested-by #ut-7d4wq2
// #im-cf13e4c1
const fsReasonForLink = ( aLink, aIndex ) => {
  if( !aLink.bWell ){
    return aLink.sPart !== null && !aLink.bGuard
      ? sReasonPartLink
      : "malformed";
  }
  const aFound = faLineForId( aIndex, aLink.sId );
  const sReason = fsReasonForFound(
    aFound, "no such statement", "duplicate id"
  );
  if( sReason !== null ){ return sReason;}
  if( aLink.sId?.startsWith( "s-" ) && aLink.sHash !== ""
    && !fbLegacySpecificationLinkHashes()){
    return "hash-qualified specification reference is no longer supported";
  }
  return fsReasonForTestTargetType( aFound.aLine );
};

module.exports = { fsReasonForLink };
