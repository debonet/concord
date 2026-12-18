"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { JSDOM } = require( "jsdom" );

const sIndex = path.join( __dirname, "../../../site/index.html" );

// @spec modules/module-df1928771e9f36ba/specs/website.md
// @proves s-ktgp7c
/* {#ut-shu0eh} */ test( "recommends retroactive adoption and names its debt cost", () => {
  const aDom = new JSDOM( fs.readFileSync( sIndex, "utf8" ));
  const aDoc = aDom.window.document;
  const sExisting = aDoc.querySelector( "#existing-projects" ).textContent;
  expect( sExisting ).toMatch( /retroactively adopting Concord is recommended/i );
  expect( sExisting ).toMatch( /paying down the project's existing technical debt/i );
  expect( sExisting ).not.toMatch( /concord (?:init|migrate|validate|query)\b/i );
  aDom.window.close();
});
