"use strict";

const fCreateHtml = require( "../scripts/languages/html.js" );

// @proves s-5sx69i
/* {#ut-j0hqls} */ test( "HTML reader reports no named function regions", () => {
  const aReader = fCreateHtml({});

  expect( aReader.fvaNamedFunction({
    sPath: "src/page.html",
    sText: "<script>function inner(){}</script><p>content</p>"
  })).toEqual( [] );
});
