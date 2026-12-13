"use strict";

const { SourceMapConsumer } = require( "source-map" );
const { fsPathRel, fbInRootScope } = require(
  "./spec-coverage-source-scope.js"
);
const {
  fnLineOriginal, ftPlaceMapped, fbMapReachesScope
} = require( "./spec-coverage-source-map-position.js" );

// @implements s-igoasz
// #im-2b956cc8
// @tested-by #ut-em9r6j
// @tested-by #ut-4vuj0f
const fvtPlaceForStmt = ({ sDirRoot, sPathAbs, vaPos, xMap, index }) => {
  const sPathRelRun = fsPathRel( sDirRoot, sPathAbs );
  if( fbInRootScope( sDirRoot, sPathRelRun )){
    if( !xMap ){ return vaPos.map(( aPos ) => [ sPathRelRun, aPos.line ]);}
    const consumer = new SourceMapConsumer( xMap );
    const aSource = index === null ? null : index.faSource( sPathAbs );
    return vaPos.map(( aPos ) => {
      const nLine = fnLineOriginal(
        consumer, aPos, aSource === null ? null : aSource.anLine
      );
      return nLine === null ? null : [ sPathRelRun, nLine ];
    });
  }
  if( !xMap || !fbMapReachesScope( sDirRoot, sPathAbs, xMap )){
    return vaPos.map(() => null );
  }
  const consumer = new SourceMapConsumer( xMap );
  return vaPos.map(( aPos ) => ftPlaceMapped({
    sDirRoot, sPathAbs, aPos, consumer, index
  }));
};

module.exports = { fvtPlaceForStmt };
