"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require(
  "../scripts/artifact-reference-syntax.js"
);
const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });

const faMarkerForToken = ( sToken, sPrefix = "* " ) => faParseSpec({
  sPath: "specs/example.md",
  sText: `${sPrefix}{${sToken}} Statement text.\n`
}).vaMarker[ 0 ];

// @proves s-gry2es
// @proves s-2k6v9x
/* {#ut-br7fyo} */ test( "classifies markers with an unknown line type as malformed", () => {
  expect( faMarkerForToken( "#x-abc123" ) ).toMatchObject({
    bMalformed: true,
    sReasonMalformed: "malformed: no line type x"
  });
});

// @proves s-ixasv4
/* {#ut-gif6tj} */ test( "maps source positions through the segment containing each offset", () => {
  const sText = "* {#s-parent} Before {s-abc123} after.\n";
  const aMarker = faParseSpec({
    sPath: "specs/example.md", sText
  }).vaMarker[ 0 ];
  expect( aMarker.vaInclusion[ 0 ].nOffset )
    .toBe( sText.indexOf( "{s-abc123}" ));
});
