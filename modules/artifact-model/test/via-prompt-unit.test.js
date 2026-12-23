"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require(
  "../scripts/artifact-reference-syntax.js"
);
const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });

const faTokenFor = ( sToken ) => faParseSpec({
  sPath: "guidance/example.md",
  sText: `* {${sToken}} A guidance line.\n`
}).vaMarker[ 0 ];

// @proves s-5g60sn
// @proves s-k4mfcb
/* {#ut-rvgtn9} */ test( "prompt delivery requires a valid guidance prompt flag", () => {
  expect( faTokenFor( "#g-abc123 for=architect via=prompt" ).bViaPrompt )
    .toBe( true );
  expect( faTokenFor( "#g-abc123 for=architect" ).bViaPrompt ).toBe( false );
  expect( faTokenFor( "#s-abc123 via=prompt" ).bViaPrompt ).toBe( false );
  expect( faTokenFor( "#g-abc123 for=architect via=email" ).bViaPrompt )
    .toBe( false );
  expect( faTokenFor( "#g-abc123 via=prompt for=architect" ).bViaPrompt )
    .toBe( false );
});
