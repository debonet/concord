"use strict";

const aHtmlModule = require( "../scripts/languages/html.js" );

// @proves s-uhmyhr
// @proves s-cn3oqp
/* {#ut-izwplx} */ test( "HTML module parses no test units from an HTML source", () => {
  expect( aHtmlModule({}).fvaTestUnit({
    sPath: "test/page.test.html",
    sText: "<script>test( 'not a test unit' );</script>"
  })).toEqual( [] );
});
