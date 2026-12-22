"use strict";

const fCreateHtml = require( "../scripts/languages/html.js" );

// @spec specs/concord-process.md
// @proves s-zsxa7g
// @proves s-ytxfg0
/* {#ut-0yp1ob} */ test.each([
  [ "comments and whitespace",
    "\n <!-- before --> <main> alpha\n beta </main> <!-- after --> \n",
    "<main> alpha beta </main>" ],
  [ "comment-like attribute and script text",
    "  <p title=\"<!-- text -->\">  alpha </p>"
      + "<script><!-- raw text -->  x</script>  ",
    "<p title=\"<!-- text -->\"> alpha </p><script><!-- raw text --> x</script>" ],
  [ "unclosed comment",
    "<main>before</main><!-- comment to end",
    "<main>before</main>" ],
  [ "empty document", " \n\t ", "" ]
])( "HTML normalisation handles %s", ( sCase, sText, sExpected ) => {
  const aReader = fCreateHtml({
    fsNormal: ( sSource ) => sSource.replace( /\s+/g, " " ).trim()
  });
  expect( aReader.fsNormal( "page.html", sText )).toBe( sExpected );
});
