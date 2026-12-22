"use strict";

const path = require( "node:path" );

const reMarker = /^\s*(?:\/\/|#|<!--|\/\*)\s*@concord-generated-from(?:\s+([^\s*]+))?/u;
const reConcordTag = /\{#((?:s|m|g|i)-[a-z0-9]+)\b|<((?:s|m|g|i)-[a-z0-9]+)\b|#((?:im|ut|it)-[a-z0-9]+)\b|@(implements|proves|tested-by|checks|guards)\s+(#?[a-z0-9][a-z0-9-]*(?:@[a-f0-9]+)?)/gu;

// @implements s-6b1d9f
// @tested-by #ut-g0nllg
// #im-3820fbc4
const fasTagInventory = ( sText ) => Array.from(
  sText.matchAll( reConcordTag ), ( aMatch ) => (
    aMatch[ 1 ] || aMatch[ 2 ] || aMatch[ 3 ]
      ? "#" + ( aMatch[ 1 ] || aMatch[ 2 ] || aMatch[ 3 ] )
      : "@" + aMatch[ 4 ] + " " + aMatch[ 5 ].replace( /^#/u, "" )
  )
).sort();

// @implements s-j9w4c2
// @implements s-5a7c2e
// @tested-by #ut-2zoygl
// #im-42b53901
const faGeneratedOutput = ( sPath, sText, fsTextAt ) => {
  const vaMarker = sText.split( /\r?\n/u ).map(( sLine, nIndex ) => ({
    sLine, nLine: nIndex + 1, aMatch: reMarker.exec( sLine )
  })).filter(( aLine ) => aLine.aMatch !== null );
  if( vaMarker.length === 0 ){ return null; }
  const vsSourcePath = vaMarker.map(( aLine ) => aLine.aMatch?.[ 1 ] || "" );
  const sSourcePath = vsSourcePath.length === 1
    ? path.posix.normalize( vsSourcePath[ 0 ].replace( /\\/gu, "/" )) : "";
  const sSourceText = sSourcePath && !path.posix.isAbsolute( sSourcePath )
    && !sSourcePath.split( "/" ).includes( ".." )
      ? fsTextAt( sSourcePath ) : null;
  const vaOutputTag = fasTagInventory( sText );
  const vaSourceTag = typeof sSourceText === "string"
    ? fasTagInventory( sSourceText ) : [];
  const bTagsMatch = typeof sSourceText === "string"
    && JSON.stringify( vaOutputTag ) === JSON.stringify( vaSourceTag );
  return {
    path: sPath,
    marker_lines: vaMarker.map(( aLine ) => aLine.nLine ),
    source_paths: vsSourcePath,
    source_path: sSourcePath || null,
    copied_tags: vaOutputTag,
    source_tags: vaSourceTag,
    tags_match: bTagsMatch,
    bExcludeFromIndexes: vaMarker.length === 1 && Boolean( sSourcePath )
      && typeof sSourceText === "string" && bTagsMatch
  };
};

module.exports = { fasTagInventory, faGeneratedOutput };
