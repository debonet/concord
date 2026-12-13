"use strict";

// @implements s-lcw0l7
// #im-71b83033
// @tested-by #ut-z7jsex
// @tested-by #ut-7yyxvv
// @tested-by #it-ay2rs0
const fVisit = ( aState, aFrom, aTo, nDistance ) => {
  const { fNodeForMarker, fsNodeKey, maVia, maDistance, vaTodo } = aState;
  const aNode = fNodeForMarker( aTo );
  const vaVia = maVia.get( aTo ) || new Set();
  vaVia.add( fsNodeKey( aFrom.sType, aFrom.sId ));
  maVia.set( aTo, vaVia );
  const nOld = maDistance.get( aTo );
  if( nOld === undefined || nDistance < nOld ){
    maDistance.set( aTo, nDistance );
    vaTodo.push( aTo );
  }
  aNode.nDistance = maDistance.get( aTo );
};

module.exports = { fVisit };
