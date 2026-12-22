"use strict";

const { fsNormal, fsHashForText } = require(
  "../../artifact-model/scripts/artifact-text-identity.js"
);
const { favxGrouped } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const { faRootRefs } = require( "../../artifact-model/scripts/specification-roots.js" );
const { faIndexForMarkers } = require( "./specification-statements.js" );

// @implements s-m9w2vx
// @implements s-b4q8zt
// #im-b4438aae
// @tested-by #it-5rshuy
// @tested-by #ut-oj138c
// @tested-by #it-ghwyog
const ffsTextIncluded = ( vaInclusion ) => {
  const avaInclusionForMarker = favxGrouped(
    vaInclusion.filter(( aIncl ) => aIncl.sReason === null ),
    ( aIncl ) => aIncl.aMarker,
    ( aIncl ) => aIncl
  );
  const asTextForMarker = new Map();
  const fsText = ( aMarker ) => {
    if( !asTextForMarker.has( aMarker )){
      const sRaw = ( avaInclusionForMarker.get( aMarker ) || [])
        .slice()
        .sort(( aA, aB ) => aB.nRel - aA.nRel )
        .reduce(( sAcc, aIncl ) => (
          sAcc.slice( 0, aIncl.nRel ) + fsText( aIncl.aTarget )
          + sAcc.slice( aIncl.nRel + aIncl.sWritten.length )
        ), aMarker.sTextRaw );
      asTextForMarker.set( aMarker, fsNormal( sRaw ));
    }
    return asTextForMarker.get( aMarker );
  };
  return fsText;
};

// @implements s-0b7m1c
// @implements s-4w1s8q
// @implements s-fc4ubx
// @implements s-83mryk
// #im-ecd95fd1
// @tested-by #it-5rshuy
// @tested-by #ut-lk7n52
const fvaSpecIncluded = ( vaSpecRaw, aParseCache ) => {
  const vaMarkerRaw = vaSpecRaw.flatMap(( aSpec ) => aSpec.vaMarker );
  const fsText = ffsTextIncluded( faRootRefs({
    vaMarker: vaMarkerRaw, ...faIndexForMarkers( vaMarkerRaw )
  }).vaInclusion );
  const faIncluded = ( aMarker ) => {
    if( aMarker.vaInclusion.length === 0 ){ return aMarker;}
    const sTextIncluded = fsText( aMarker );
    return {
      ...aMarker,
      sTextIncluded,
      sHash: aParseCache === undefined
        ? fsHashForText( sTextIncluded )
        : aParseCache.fsHash( sTextIncluded, fsHashForText )
    };
  };
  return vaSpecRaw.map(( aSpec ) => ({
    ...aSpec, vaMarker: aSpec.vaMarker.map( faIncluded )
  }));
};

module.exports = { ffsTextIncluded, fvaSpecIncluded };
