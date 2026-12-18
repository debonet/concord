"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { JSDOM } = require( "jsdom" );

const sIndex = path.join( __dirname, "../../../site/index.html" );

// @spec modules/module-df1928771e9f36ba/specs/website.md
// @proves s-jncvuz
/* {#ut-kep87m} */ test( "lists the GitHub, documentation, and npm links after the setup prompt", () => {
  const aDom = new JSDOM( fs.readFileSync( sIndex, "utf8" ));
  const aDoc = aDom.window.document;
  const vaLink = Array.from( aDoc.querySelectorAll( ".hero-links a" ), ( aLink ) => ({
    sText: aLink.textContent.trim(), sHref: aLink.href
  }));
  expect( vaLink ).toEqual([
    { sText: "GitHub", sHref: "https://github.com/debonet/concord" },
    { sText: "Documentation", sHref: "https://github.com/debonet/concord#readme" },
    { sText: "npm", sHref: "https://www.npmjs.com/package/@debonet/concord" }
  ]);
  expect( aDoc.querySelector( ".agent-card" ).compareDocumentPosition(
    aDoc.querySelector( ".hero-links" )
  ) & aDom.window.Node.DOCUMENT_POSITION_FOLLOWING ).toBeTruthy();
  aDom.window.close();
});
