"use strict";

const aHtml = require( "../scripts/languages/html.js" );

// @proves s-rh750h
// @proves s-xp3ei7
/* {#ut-rrnv42} */ test( "HTML language reading is exported by its dedicated module", () => {
  expect( aHtml.sLanguageName ).toBe( "html" );
  expect( aHtml.vsExtension ).toEqual([ ".html", ".htm" ]);
});
