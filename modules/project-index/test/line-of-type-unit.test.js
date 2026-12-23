"use strict";

const { fvaLineOfType } = require( "../scripts/specification-statements.js" );

// @proves s-74bf31
/* {#ut-gonbvy} */ test( "returns only well-formed lines whose type matches the requested type", () => {
  const aMotive = { sId: "m-aaaaaa", sType: "m", bMalformed: false };
  const aRule = { sId: "s-bbbbbb", sType: "s", bMalformed: false };
  const aMalformedMotive = { sId: null, sType: "m", bMalformed: true };
  const aModel = { vaMarker: [ aMotive, aRule, aMalformedMotive ] };

  expect( fvaLineOfType( aModel, "m" )).toEqual([ aMotive ]);
  expect( fvaLineOfType( aModel, "s" )).toEqual([ aRule ]);
  expect( fvaLineOfType( aModel, "g" )).toEqual( [] );
});
