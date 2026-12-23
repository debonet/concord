"use strict";

const fCreateHtml = require( "../scripts/languages/html.js" );

// @proves s-qwlue5
/* {#ut-3gc1b5} */ test( "HTML reader has no test-wrapper or directive-gap hooks", () => {
  const fHtml = fCreateHtml({});

  expect( fHtml.freCallWrapper({ sPath: "test/page.test.html" }, {}))
    .toBe( null );
  expect( fHtml.fbDirectiveGapLine( "<!-- @proves s-abc123@1234567 -->" ))
    .toBe( false );
});
