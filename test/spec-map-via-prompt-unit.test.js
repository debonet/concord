"use strict";

const { fbViaPrompt } = require( "../scripts/spec-map-index.js" );

// @proves s-k4mfcb
/* {#ut-rvgtn9} */ test( "prompt delivery requires a valid guidance prompt flag", () => {
  const aToken = {
    sType: "g",
    sVia: "prompt",
    sFor: "architect",
    bViaEarly: false
  };

  expect( fbViaPrompt( aToken )).toBe( true );
  expect( fbViaPrompt({ ...aToken, sVia: null })).toBe( false );
  expect( fbViaPrompt({ ...aToken, sType: "s" })).toBe( false );
  expect( fbViaPrompt({ ...aToken, sVia: "email" })).toBe( false );
  expect( fbViaPrompt({ ...aToken, bViaEarly: true })).toBe( false );
});
