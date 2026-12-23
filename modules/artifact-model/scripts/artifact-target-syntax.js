"use strict";

// @implements s-gtd07x
// @implements s-sirhj3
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
// @implements s-gtd07x
// @implements s-en1xk7
// @tested-by #ut-z8p3qd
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
