"use strict";

const { fbCompleteForLines } = require( "../scripts/artifact-markdown-structure.js" );
const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require(
  "../scripts/artifact-reference-syntax.js"
);
const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });

// @proves s-tv24sx
/* {#ut-isvcs7} */ test( "recognizes the completeness marker after the title only", () => {
  expect( fbCompleteForLines([
    "# A specification", "", "Statement ids: complete", "", "## API"
  ])).toBe( true );

  expect( fbCompleteForLines([
    "# A specification", "", "Introduction", "", "Statement ids: complete"
  ])).toBe( false );
  expect( fbCompleteForLines([
    "Statement ids: complete", "", "## API"
  ])).toBe( false );
  expect( fbCompleteForLines([
    "# A specification", "", "Statement ids: Complete"
  ])).toBe( false );
  expect( fbCompleteForLines([
    "# A specification", "", "Statement ids: complete  "
  ])).toBe( true );
});

// @proves s-tv24sx
/* {#ut-nerga1} */ test( "spec parsing recognizes completeness and unmarked behavior blocks", () => {
  const aParsed = faParseSpec({
    sPath: "specs/example.md",
    sText: [
      "# Example", "", "Statement ids: complete", "", "## API", "",
      "* {#s-abc123} Marked behavior.", "* Unmarked behavior."
    ].join( "\n" )
  });
  expect( aParsed.bComplete ).toBe( true );
  expect( aParsed.vaUnmarked.map(( aBlock ) => aBlock.sWords )).toEqual([
    "Unmarked behavior."
  ]);

  const aIncomplete = faParseSpec({
    sPath: "specs/example.md",
    sText: "# Example\n\nIntroduction\n\nStatement ids: complete\n"
  });
  expect( aIncomplete.bComplete ).toBe( false );
});
