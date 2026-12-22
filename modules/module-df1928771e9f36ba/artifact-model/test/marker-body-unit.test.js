"use strict";

const { favaMarkerForBody } = require( "../../project-index/scripts/specification-statements.js" );

// @proves s-15d6ae
/* {#ut-mi9syk} */ test( "groups valid markers by id body across marker types", () => {
  const vaMarker = [
    { sId: "s-aaaaaa", sBody: "aaaaaa", sType: "s", bMalformed: false },
    { sId: "m-aaaaaa", sBody: "aaaaaa", sType: "m", bMalformed: false },
    { sId: "g-bbbbbb", sBody: "bbbbbb", sType: "g", bMalformed: false },
    { sId: null, sBody: "cccccc", sType: "s", bMalformed: false },
    { sId: "s-dddddd", sBody: "dddddd", sType: "s", bMalformed: true }
  ];

  const avaMarker = favaMarkerForBody( vaMarker );

  expect( Array.from( avaMarker.keys())).toEqual([ "aaaaaa", "bbbbbb" ]);
  expect( avaMarker.get( "aaaaaa" )).toEqual( vaMarker.slice( 0, 2 ));
  expect( avaMarker.get( "bbbbbb" )).toEqual([ vaMarker[ 2 ]]);
});
