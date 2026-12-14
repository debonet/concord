"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require(
  "../scripts/artifact-reference-syntax.js"
);
const { fvnLineStart } = require( "../scripts/source-text-utilities.js" );

const { faParseSpec } = faParser({
  aMarkdownStructure: { ...aMarkdownStructure, fvnLineStart },
  aReferenceSyntax
});
const fvsReasonForAudience = ( sToken ) => faParseSpec({
  sPath: "specs/example.md",
  sText: `# Example\n\n* {${sToken}} Guidance.\n`
}).vaMarker[ 0 ].vsReasonAttr;

// @proves s-johg6m
/* {#ut-nz4r24} */ test( "audience reason maps marker type and validates its labels", () => {
  expect( fvsReasonForAudience( "#m-abc123" )).toEqual( [] );
  expect( fvsReasonForAudience( "#m-abc123 for=fixer" )).toEqual([
    "audience list on a line of type motive (m)"
  ]);
  expect( fvsReasonForAudience( "#g-abc123" )).toEqual([
    "guidance with no audience list"
  ]);
  expect( fvsReasonForAudience( "#g-abc123 for=fixer,architect" ))
    .toEqual( [] );
  expect( fvsReasonForAudience( "#g-abc123 for=fixer,,architect" ))
    .toEqual([ "audience list holds an empty label" ]);
});
