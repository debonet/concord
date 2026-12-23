"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require( "../scripts/artifact-markdown-structure.js" );
const aReferenceSyntax = require( "../scripts/artifact-reference-syntax.js" );
const { fvnLineStart } = require( "../scripts/source-text-utilities.js" );

const { faParseSpec } = faParser({
  aMarkdownStructure: { ...aMarkdownStructure, fvnLineStart },
  aReferenceSyntax
});

// @proves s-bjb16j
// @proves s-yt94mj
/* {#ut-27ttx9} */ test( "an interactive check target list is malformed without an implementation reader", () => {
  const aParsed = faParseSpec({
    sPath: "specs/a.md",
    sText: "# A\n\n* {#i-abc123 >src/missing.js} **Do:** open it. "
      + "**Look for:** a box.\n"
  });
  expect( aParsed.vaMarker ).toHaveLength( 1 );
  expect( aParsed.vaMarker[ 0 ].vsReasonAttr ).toContain(
    "target list on a line of type interactive check (i)"
  );
});
