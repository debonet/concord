"use strict";

const fCreateHtml = require( "../scripts/languages/html.js" );

// @proves s-zsxa7g
/* {#it-9pclib} */ test( "HTML normalization removes comments and normalizes whitespace", () => {
  const fHtml = fCreateHtml({
    fsNormal: ( sText ) => sText.replace( /\s+/g, " " ).trim()
  });
  const sHtml = "\n  <!-- outside -->\n"
    + "<div data-note=\"<!-- attribute text -->\">  alpha\n beta </div>\n"
    + "<script><!-- script text -->  x</script><!-- trailing -->  \n";

  expect( fHtml.fsNormal( "page.html", sHtml )).toBe(
    '<div data-note="<!-- attribute text -->"> alpha beta </div> '
      + "<script><!-- script text --> x</script>"
  );
});
