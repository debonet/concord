"use strict";

const { reStableLineId } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );

// @implements s-lq51jk
// @implements s-akak2m
// @implements s-m46ilp
// @implements s-06hocw
// @implements s-z7n6kd
// @implements s-akak2m
// @implements s-a4k7q2
// #im-1856bb7d
// @tested-by #it-x0ohf0
// @tested-by #ut-o6a5xn
// @tested-by #ut-r4m9k1
const faMotiveSupersession = ( vaMarker, avaMarkerForId ) => {
  const vaBad = [];
  const vaEntry = [];
  const vaMarked = vaMarker.filter(( aMarker ) => (
    aMarker.sSupersededBy !== null
  ));
  vaMarked.forEach(( aMarker ) => {
    const sText = aMarker.sId + " superseded-by=" + aMarker.sSupersededBy;
    const fBad = ( sReason ) => vaBad.push({
      sPath: aMarker.sPath, nLine: aMarker.nLine, sText, sReason
    });
    if( aMarker.sType !== "m" ){
      fBad( "superseded-by attribute may only be carried by a motive" );
      return;
    }
    if( !aMarker.bClosed || !reStableLineId.test( aMarker.sSupersededBy )){
      fBad( "malformed superseded-by attribute" );
      return;
    }
    const vaOld = avaMarkerForId.get( aMarker.sId ) || [];
    const vaNew = avaMarkerForId.get( aMarker.sSupersededBy ) || [];
    if( vaOld.length !== 1 || vaOld[ 0 ].sType !== "m" ){
      fBad( vaOld.length === 0 ? "superseded motive does not resolve"
        : vaOld.length > 1 ? "superseded motive is ambiguous"
          : "replacement reference is not a motive" );
      return;
    }
    if( vaNew.length !== 1 || vaNew[ 0 ].sType !== "m" ){
      fBad( vaNew.length === 0 ? "replacement motive does not resolve"
        : vaNew.length > 1 ? "replacement motive is ambiguous"
          : "replacement reference is not a motive" );
      return;
    }
    if( aMarker.sId === aMarker.sSupersededBy ){
      fBad( "a motive cannot supersede itself" );
      return;
    }
    vaEntry.push({
      sOld: aMarker.sId,
      sNew: aMarker.sSupersededBy,
      aOld: vaOld[ 0 ],
      aNew: vaNew[ 0 ],
      sPath: aMarker.sPath,
      nLine: aMarker.nLine,
      sText
    });
  });
  const maNext = new Map( vaEntry.map(( aEntry ) => [ aEntry.sOld, aEntry.sNew ]) );
  const fbHasCycleFrom = ( sFrom ) => {
    const asSeen = new Set();
    let sAt = sFrom;
    while( maNext.has( sAt )){
      if( asSeen.has( sAt )){ return true;}
      asSeen.add( sAt );
      sAt = maNext.get( sAt );
    }
    return false;
  };
  const asCycle = new Set( vaEntry.filter(( aEntry ) => (
    fbHasCycleFrom( aEntry.sOld )
  )));
  asCycle.forEach(( aEntry ) => vaBad.push({
    sPath: aEntry.sPath, nLine: aEntry.nLine,
    sText: aEntry.sText, sReason: "supersession relationships contain a cycle"
  }));
  return {
    vaSupersession: vaEntry.filter(( aEntry ) => !asCycle.has( aEntry )),
    vaBad
  };
};

module.exports = { faMotiveSupersession };
