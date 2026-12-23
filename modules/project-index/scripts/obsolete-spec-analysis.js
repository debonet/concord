"use strict";

// @implements s-5p1t8x
// @implements s-uet4sd
// @implements s-2xqt09
// @implements s-bnd044
// #im-078811c7
// @tested-by #ut-cascad
// @tested-by #it-casgad
// @tested-by #ut-q3c6w8
const fvaObsoleteSpecForModel = ( aModel ) => {
  const asSuperseded = new Set(( aModel.vaSupersession || [])
    .map(( aEntry ) => aEntry.sOld ));
  if( asSuperseded.size === 0 ){ return [];}
  const maParent = new Map();
  const fAddParent = ( aMarker, aParent ) => {
    if( aMarker === null || aParent === null ){ return;}
    const vaParent = maParent.get( aMarker ) || [];
    vaParent.push( aParent );
    maParent.set( aMarker, vaParent );
  };
  ( aModel.aRootRefs.vaList || [])
    .filter(( aList ) => aList.sReason === null )
    .forEach(( aList ) => aList.vaRef.forEach(( aRef ) => (
      fAddParent( aList.aMarker, aRef.aTarget )
    )));
  ( aModel.aRootRefs.vaInclusion || [])
    .filter(( aInclusion ) => aInclusion.sReason === null )
    .forEach(( aInclusion ) => (
      fAddParent( aInclusion.aMarker, aInclusion.aTarget )
    ));
  return aModel.vaMarker
    .filter(( aMarker ) => (
      aMarker.sType === "s" && aMarker.sId !== null && !aMarker.bMalformed
    ))
    .map(( aMarker ) => {
      const vaFound = new Set();
      const asSeen = new Set();
      const vaToVisit = [ aMarker ];
      while( vaToVisit.length > 0 ){
        const aAt = vaToVisit.pop();
        if( asSeen.has( aAt )){ continue;}
        asSeen.add( aAt );
        if( aAt.sType === "m" && asSuperseded.has( aAt.sId )){
          vaFound.add( aAt.sId );
        }
        ( maParent.get( aAt ) || []).forEach(( aParent ) => (
          vaToVisit.push( aParent )
        ));
      }
      return vaFound.size === 0 ? null : {
        sPath: aMarker.sPath,
        nLine: aMarker.nLine,
        sId: aMarker.sId,
        vaSupersededMotive: Array.from( vaFound ).sort()
      };
    })
    .filter( Boolean )
    .sort(( aA, aB ) => (
      aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
    ));
};

module.exports = { fvaObsoleteSpecForModel };
