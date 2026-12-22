"use strict";

const { faCheckForText } = require( "../scripts/human-check-analysis.js" );

// @proves s-0eydbi
// @proves s-g8vx0p
// @proves s-zac0m4
/* {#ut-soqx4t} */ test( "parses Do and Look for labels and rejects malformed instructions", () => {
  expect( faCheckForText(
    "  **Do:** click Save  **Look for:** a confirmation appears  "
  )).toEqual({
    sReason: null,
    sDo: "click Save",
    sLook: "a confirmation appears"
  });

  expect( faCheckForText( "**Do:** act" ).sReason )
    .toContain( "lacks **Do:** or **Look for:**" );
  expect( faCheckForText( "**Look for:** result **Do:** action" ).sReason )
    .toBe( "**Look for:** before **Do:**" );
  expect( faCheckForText( "**Do:** **Look for:** result" ).sReason )
    .toBe( "interactive check with no text after a label" );
  expect( faCheckForText( "**Do:** action **Look for:**   " ).sReason )
    .toBe( "interactive check with no text after a label" );
});
