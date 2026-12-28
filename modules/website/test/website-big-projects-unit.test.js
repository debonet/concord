"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { JSDOM } = require( "jsdom" );

// @spec modules/website/specs/website.md
// @proves s-tqu2kz
// @proves s-t5qa7t
/* {#ut-jisqcv} */ test( "the page explains how Concord supports projects beyond a prompt", () => {
  const sHtml = fs.readFileSync(
    path.join( __dirname, "../../../site/index.html" ), "utf8"
  );
  const { document } = new JSDOM( sHtml ).window;
  const aSection = document.querySelector( "#big-projects" );

  expect( aSection ).not.toBeNull();
  expect( aSection.querySelector( ".section-kicker" ).textContent )
    .toBe( "Built for big projects" );
  expect( aSection.querySelector( "h2" ).textContent )
    .toBe( "Grow beyond the context window." );
  expect( aSection.textContent ).toContain( "recover important decisions" );
  expect( aSection.textContent ).toContain( "Clear module boundaries make components easier to replace and reuse." );
  expect( aSection.textContent ).toContain( "give agents a focused part of the system to understand" );
});
