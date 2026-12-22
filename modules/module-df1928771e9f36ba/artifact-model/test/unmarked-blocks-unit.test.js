"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require( "../scripts/artifact-reference-syntax.js" );
const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });

// @proves s-tv24sx
/* {#ut-e06g18} */ test( "spec parsing maps unmarked blocks to their source locations", () => {
  const aParsed = faParseSpec({
    sPath: "specs/example.md",
    sText: [
      "# Example", "", "Statement ids: complete", "", "## API", "",
      "* An unmarked behavior."
    ].join( "\n" )
  });

  expect( aParsed.vaUnmarked ).toEqual([{
    sPath: "specs/example.md", nLine: 7, sWords: "An unmarked behavior."
  }]);
});
