"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { JSDOM } = require( "jsdom" );

const sIndex = path.join( __dirname, "../../../site/index.html" );

// @spec modules/module-df1928771e9f36ba/specs/website.md
// @proves s-5jn7va
// @proves s-n3b9z5
// @proves s-l6ql8m
/* {#ut-ajzkss} */ test( "shows the three Concord setup steps and links to AGENTS.md", () => {
  const aDom = new JSDOM( fs.readFileSync( sIndex, "utf8" ));
  const aDoc = aDom.window.document;
  expect( aDoc.querySelector( ".agent-label" ).textContent.trim() )
    .toBe( "Copy this prompt into your coding agent:" );
  expect( Array.from( aDoc.querySelectorAll( ".agent-steps > li" ),
    ( aStep ) => aStep.textContent.trim() )).toEqual([
    "Install Concord globally with npm install -g @debonet/concord.",
    "Run concord init from the project root.",
    "Follow Concord's instructions in AGENTS.md."
  ]);
  expect( aDoc.querySelector( ".agent-steps a" ).href )
    .toBe( "https://github.com/debonet/concord/blob/main/AGENTS.md" );
  aDom.window.close();
});
