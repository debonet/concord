"use strict";

const { TargetHasher } = require( "../scripts/spec-map-index.js" );

const faModel = ( vaMarker, vaSpecParsed = [] ) => {
  const avaMarkerForId = new Map();
  const avaMarkerForBody = new Map();
  vaMarker.forEach(( aMarker ) => {
    const vaId = avaMarkerForId.get( aMarker.sId ) || [];
    avaMarkerForId.set( aMarker.sId, vaId.concat([ aMarker ]));
    const sBody = aMarker.sId.slice( 2 );
    const vaBody = avaMarkerForBody.get( sBody ) || [];
    avaMarkerForBody.set( sBody, vaBody.concat([ aMarker ]));
  });
  return { avaMarkerForId, avaMarkerForBody, vaSpecParsed };
};

// @proves s-zqlnzb
/* {#ut-uy4l4m} */ test( "hashes a uniquely resolved pointer target and rejects missing or duplicate ids", () => {
  const aTarget = { sId: "p-abcdef", sHash: "1234567" };
  const aEnv = { aFiles: {} };

  expect( new TargetHasher( faModel([ aTarget ]), aEnv ).fsHash( "p-abcdef" ))
    .toBe( "1234567" );
  expect( new TargetHasher( faModel([]), aEnv ).fsHash( "p-abcdef" ))
    .toBeNull();
  expect( new TargetHasher( faModel([ aTarget, aTarget ]), aEnv )
    .fsHash( "p-abcdef" )).toBeNull();
});
