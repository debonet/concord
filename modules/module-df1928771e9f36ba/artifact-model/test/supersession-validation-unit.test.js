"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aParser = faParser({
  aMarkdownStructure: require( "../scripts/artifact-markdown-structure.js" ),
  aReferenceSyntax: require( "../scripts/artifact-reference-syntax.js" )
});

const fvsReasonForSupersededBy = ( sMarker ) => aParser.faParseSpec({
  sPath: "specs/a.md",
  sText: "# Example\n\n" + sMarker
}).vaMarker[ 0 ].vsReasonAttr;

// @proves s-bzlx4r
/* {#ut-cwx9cc} */ test( "supersession attribute validation checks type, shape, and id syntax", () => {
  expect( fvsReasonForSupersededBy( "{#m-aaaaaa} A motive." ))
    .toEqual([]);
  expect( fvsReasonForSupersededBy(
    "{#m-aaaaaa superseded-by=m-bbbbbb} A motive."
  )).toEqual([]);
  expect( fvsReasonForSupersededBy(
    "{#s-aaaaaa superseded-by=m-bbbbbb} A statement."
  ))
    .toEqual([ "superseded-by attribute may only be carried by a motive" ]);
  expect( fvsReasonForSupersededBy(
    "{#m-aaaaaa superseded-by=m-bbbbbb A motive."
  ))
    .toEqual([ "malformed or repeated superseded-by attribute" ]);
  expect( fvsReasonForSupersededBy(
    "{#m-aaaaaa superseded-by=m-?} A motive."
  ))
    .toEqual([ "superseded-by must name a complete motive id" ]);
});
