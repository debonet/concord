"use strict";

const path = require( "path" );
const { fileURLToPath } = require( "url" );
const { fsPathRel, fbInRootScope } = require(
  "./spec-coverage-source-scope.js"
);

const fsPathForSource = ( sPathAbs, sSource ) => (
  sSource.startsWith( "file://" )
    ? fileURLToPath( sSource )
    : path.resolve( path.dirname( sPathAbs ), sSource )
);

const fbMapReachesScope = ( sDirRoot, sPathAbs, xMap ) => (
  ( xMap.sources || []).some(( sSource ) => (
    typeof sSource === "string" && fbInRootScope( sDirRoot, fsPathRel(
      sDirRoot,
      fsPathForSource( sPathAbs, xMap.sourceRoot
        ? xMap.sourceRoot.replace( /\/?$/, "/" ) + sSource
        : sSource
      )
    ))
  ))
);

// @implements s-m3tqg6
// #im-7dc0101c
// @tested-by #ut-1b85li
// @tested-by #it-i5sd50
// @tested-by #it-pqqayb
const fnLineOriginal = ( consumer, aPos, anLineExecutable ) => {
  const aOrig = consumer.originalPositionFor({
    line: aPos.line, column: aPos.column
  });
  if( aOrig.line === null ){ return null;}
  return anLineExecutable === null || anLineExecutable.has( aOrig.line )
    ? aOrig.line
    : null;
};

// @implements s-m3tqg6
// @implements s-u50lci
// @implements s-azai1i
// #im-80b6dd0a
// @tested-by #ut-saufzc
// @tested-by #ut-kys5t2
const ftPlaceMapped = ({ sDirRoot, sPathAbs, aPos, consumer, index }) => {
  const aOrig = consumer.originalPositionFor({
    line: aPos.line, column: aPos.column
  });
  if( aOrig.line === null || aOrig.source === null ){ return null;}
  const sPathSrc = fsPathForSource( sPathAbs, aOrig.source );
  const sPathSrcRel = fsPathRel( sDirRoot, sPathSrc );
  if( !fbInRootScope( sDirRoot, sPathSrcRel )){ return null;}
  const aSource = index === null ? null : index.faSource( sPathSrc );
  return aSource !== null && !aSource.anLine.has( aOrig.line )
    ? null
    : [ sPathSrcRel, aOrig.line ];
};

module.exports = { fnLineOriginal, fsPathForSource, fbMapReachesScope, ftPlaceMapped };
