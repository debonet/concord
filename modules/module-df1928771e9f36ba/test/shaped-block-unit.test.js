"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require(
  "../scripts/artifact-reference-syntax.js"
);
const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });

// @proves s-b1flmr
// @proves s-tv24sx
/* {#ut-o7ooy1} */ test( "reports only statement-shaped blocks in complete specs", () => {
  const aSpec = faParseSpec({
    sPath: "specs/example.md",
    sText: [
      "# Example", "Statement ids: complete", "## API",
      "A complete behavior.", "- The edge case holds.",
      "## Required text", "- token", "## Purpose", "A behavior.",
      "## Dependencies", "A behavior.", "## API", "---", "A category:"
    ].join( "\n" )
  });

  expect( aSpec.vaUnmarked ).toEqual([
    { sPath: "specs/example.md", nLine: 4,
      sWords: "A complete behavior." },
    { sPath: "specs/example.md", nLine: 5,
      sWords: "The edge case holds." },
    { sPath: "specs/example.md", nLine: 7, sWords: "token" }
  ]);
});
