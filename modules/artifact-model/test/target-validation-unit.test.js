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
const fvsReasonForMarker = ( sMarker ) => faParseSpec({
  sPath: "specs/example.md",
  sText: "# Example\n\n* " + sMarker + " A marker.\n"
}).vaMarker[ 0 ].vsReasonAttr;

// @proves s-19r4k9
// @proves s-bjb16j
// @proves s-q8x4mr
// @proves s-w75973
/* {#ut-qltua6} */ test( "target-list validation accepts pointer targets and rejects malformed placement", () => {
  expect( fvsReasonForMarker(
    "{#p-abc123 >s-abc123,specs/a.md}"
  ))
    .toEqual([]);
  expect( fvsReasonForMarker( "{#p-abc123 >}" ))
    .toEqual([ "empty target" ]);
  expect( fvsReasonForMarker( "{#p-abc123 >../outside}" ))
    .toEqual([ "target ../outside in no known form" ]);
  expect( fvsReasonForMarker( "{#p-abc123}" ))
    .toEqual([ "no target list on a line of type pointer (p)" ]);
  expect( fvsReasonForMarker( "{#s-abc123}" )).toEqual([]);
  expect( fvsReasonForMarker( "{#s-abc123 >s-abc123}" ))
    .toEqual([ "target list on a line of type statement (s)" ]);
});
