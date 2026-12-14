"use strict";

const { faGroupEnd } = require( "../scripts/test-call-parser.js" );

// @spec specs/test-call-parser.md
// @proves s-k9c32y
/* {#ut-bcc8sv} */ test( "reports the source end when a nested group is unterminated", () => {
  const sText = '( [ "a ]"';
  expect( faGroupEnd( sText, 0 )).toEqual({
    nEnd: sText.length, bClosed: false
  });
});
