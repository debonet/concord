"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { JSDOM } = require( "jsdom" );

// @spec modules/module-df1928771e9f36ba/specs/website.md
// @proves s-psszeb
/* {#ut-v63fu8} */ test( "learn more follows the model section and links to project resources", () => {
  const sHtml = fs.readFileSync(
    path.join( __dirname, "../../../site/index.html" ), "utf8"
  );
  const { document } = new JSDOM( sHtml ).window;
  const aModel = document.querySelector( "#concord-model" );
  const aLearn = document.querySelector( "#learn-more" );

  expect( aModel.compareDocumentPosition( aLearn )
    & document.defaultView.Node.DOCUMENT_POSITION_FOLLOWING ).toBeTruthy();
  expect( aLearn.querySelector( "h2" ).textContent )
    .toBe( "Learn more about Concord." );
  expect( Array.from( aLearn.querySelectorAll( "a" ), ( aLink ) => aLink.href ) )
    .toEqual([
      "https://github.com/debonet/concord",
      "https://github.com/debonet/concord#readme",
      "https://www.npmjs.com/package/@debonet/concord"
    ]);
});
