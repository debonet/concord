"use strict";

const { fbSplittable } = require( "./spec-map-migration-api.js" );

// @proves s-5fldjm
/* {#ut-v8ce1d} */ test( "splits only uniquely marked, valid specification part lists", () => {
  const aValid = {
    sType: "s", bMalformed: false, sId: "s-parent", sParts: "web,cli"
  };
  const faModel = ( aMarker, vaMarker = [ aMarker ]) => ({
    avaMarkerForId: new Map([[ aMarker.sId, vaMarker ]])
  });

  expect( fbSplittable( faModel( aValid ), aValid )).toBe( true );
  expect( fbSplittable( faModel( { ...aValid, sType: "p" }), {
    ...aValid, sType: "p"
  })).toBe( false );
  expect( fbSplittable( faModel( { ...aValid, bMalformed: true }), {
    ...aValid, bMalformed: true
  })).toBe( false );
  expect( fbSplittable( faModel( { ...aValid, sId: null }), {
    ...aValid, sId: null
  })).toBe( false );
  expect( fbSplittable( faModel( aValid, [ aValid, aValid ]), aValid ))
    .toBe( false );
  expect( fbSplittable( faModel( { ...aValid, sParts: "web,web" }), {
    ...aValid, sParts: "web,web"
  })).toBe( false );
});
