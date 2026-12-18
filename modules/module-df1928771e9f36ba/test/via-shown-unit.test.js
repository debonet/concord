"use strict";

const { fsViaShown } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-v5vfac
/* {#ut-pt6s7k} */ test( "shows the prompt-delivery label only when the guidance marker carries it", () => {
  expect( fsViaShown({ bViaPrompt: true })).toBe( " via=prompt" );
  expect( fsViaShown({ bViaPrompt: false })).toBe( "" );
  expect( fsViaShown({})).toBe( "" );
});
