"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require( "../scripts/artifact-reference-syntax.js" );
const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });

// @proves s-ixasv4
/* {#ut-swi91n} */ test( "maps a text offset through the segment containing it", () => {
  const sText = "> introductory text\n> {#s-abc123} marker text";
  const aParsed = faParseSpec({ sPath: "specs/example.md", sText });

  expect( aParsed.vaMarker[ 0 ].nOffset )
    .toBe( sText.indexOf( "{#s-abc123}" ));
});
