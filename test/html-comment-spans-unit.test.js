"use strict";

const fCreateHtml = require( "../scripts/languages/html.js" );

// @proves s-2moieq
// @proves s-37d7y5
/* {#ut-twltqt} */ test( "HTML scanner finds comments outside raw text and attributes", () => {
  const sText = "<!-- outside -->"
    + "<p title=\"<!-- double-quoted attribute -->\""
    + " data-note='<!-- single-quoted attribute -->'>text</p>"
    + "<script><!-- script text --></script>"
    + "<style><!-- style text --></style>"
    + "<!-- unterminated";
  const aHtml = fCreateHtml.faHtmlForText( sText );

  expect( aHtml.vtComment.map(([ nStart, nEnd ]) => (
    sText.slice( nStart, nEnd )
  ))).toEqual([ "<!-- outside -->", "<!-- unterminated" ]);
});

// @proves s-2moieq
// @proves s-37d7y5
/* {#ut-5fj8e9} */ test( "HTML comment spans end at the next close delimiter outside special content", () => {
  const sText = "<!-- first --><!-- second -->"
    + "<p title=\"<!-- attribute -->\">text</p>"
    + "<script><!-- script content --></script>"
    + "<style><!-- style content --></style>";
  const aHtml = fCreateHtml.faHtmlForText( sText );

  expect( aHtml.vtComment.map(([ nStart, nEnd ]) => (
    sText.slice( nStart, nEnd )
  ))).toEqual([ "<!-- first -->", "<!-- second -->" ]);
});
