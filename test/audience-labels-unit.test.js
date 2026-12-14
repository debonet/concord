"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require( "../scripts/artifact-reference-syntax.js" );
const { fvnLineStart } = require( "../scripts/source-text-utilities.js" );

const { faParseSpec } = faParser({
  aMarkdownStructure: { ...aMarkdownStructure, fvnLineStart },
  aReferenceSyntax
});
const fvsReasonForAudience = ( sFor ) => faParseSpec({
  sPath: "specs/example.md",
  sText: "# Example\n\n* {#g-abc123 for=" + sFor + "} Guidance.\n"
}).vaMarker[ 0 ].vsReasonAttr;

// @proves s-johg6m
/* {#ut-52ddkx} */ test( "audience labels reject empty, malformed, and duplicate labels", () => {
  expect( fvsReasonForAudience( "fixer,architect" )).toEqual([]);
  expect( fvsReasonForAudience( "fixer-2,v3" )).toEqual([]);
  expect( fvsReasonForAudience( "fixer,,architect" )).toEqual([
    "audience list holds an empty label"
  ]);
  expect( fvsReasonForAudience( "Fixer" )).toEqual([
    "audience list holds a label in another form"
  ]);
  expect( fvsReasonForAudience( "fixer_name" )).toEqual([
    "audience list holds a label in another form"
  ]);
  expect( fvsReasonForAudience( "fixer name" )).toEqual([
    "audience list holds a label in another form"
  ]);
  expect( fvsReasonForAudience( "fixer,fixer" )).toEqual([
    "audience list names a label twice"
  ]);
});
