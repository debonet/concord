"use strict";

// @implements s-en1xk7
// @implements s-9zllrl
// @tested-by #ut-4b3irr
// #im-6d27a23b
const reTargetId = /^[a-z]-[a-z0-9]{6}$/;
const reTargetSlug = new RegExp(
  "^([\\w.@/-]+\\.md)#([\\p{L}\\p{N}]+(?:-[\\p{L}\\p{N}]+)*)$", "u"
);
const reTargetCollection = /^(?:[\w.@-]+\/)*\*\/specs?\/$/;
const reTargetPath = new RegExp(
  "^(?!/)(?!(?:.*/)?\\.\\.(?:/|$))[\\w.@-]+(?:/[\\w.@-]+)*/?$"
);

// @implements s-8eu345
// @implements s-m96pup
// @implements s-en1xk7
// @tested-by #ut-z8p3qd
// @tested-by #it-4fhfpl
// @tested-by #it-hwfuk6
// @tested-by #it-wuv5kc
// #im-3aa36379
const fsKindForTarget = ( sTarget ) => {
  if( reTargetId.test( sTarget )){ return "id";}
  if( reTargetSlug.test( sTarget )){ return "slug";}
  if( reTargetCollection.test( sTarget )){ return "collection";}
  return reTargetPath.test( sTarget ) ? "path" : null;
};

module.exports = {
  reTargetId,
  reTargetSlug,
  reTargetCollection,
  reTargetPath,
  fsKindForTarget
};
