"use strict";

const { ParseCache, fClearCache } = require( "../scripts/parse-cache.js" );

// @proves s-3uvhjm
/* {#ut-3s16kw} */ test( "the parsed-source cache exports its public operations", () => {
  expect( typeof ParseCache ).toBe( "function" );
  expect( typeof fClearCache ).toBe( "function" );
});
