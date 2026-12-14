"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require(
  "../scripts/artifact-reference-syntax.js"
);
const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });

const faStatement = ( sText ) => faParseSpec({
  sPath: "specs/example.md",
  sText: "# Example\n\n* {#s-parent} " + sText + "\n"
}).vaMarker[ 0 ];

// @proves s-ixasv4
// @proves s-8ej89k
/* {#ut-kqt3xa} */ test( "reads inclusions from statement text outside code spans", () => {
  const vaInclusion = faStatement(
    "Rule {s-abc123} and `{m-def456}` then {s-bad}"
  ).vaInclusion;

  expect( vaInclusion.map(( a ) => a.sWritten )).toEqual([
    "{s-abc123}", "{s-bad}"
  ]);
  expect( vaInclusion[ 0 ]).toMatchObject({
    aRef: { sRef: "s-abc123", sId: "s-abc123", sType: "s" },
    sPath: "specs/example.md",
    nLine: 3
  });
  expect( vaInclusion[ 1 ]).toMatchObject({ aRef: null });
});

// @proves s-ixasv4
// @proves s-8ej89k
// @proves s-yallh6
/* {#ut-58xsx6} */ test( "honors the statement-text interval when selecting inclusions", () => {
  const aParsed = faParseSpec({
    sPath: "specs/example.md",
    sText: "# Heading {s-heading}\n\nProse {s-prose}\n"
      + "\n* {#s-parent} Statement {s-body}\n"
  });
  expect( aParsed.vaMarker[ 0 ].vaInclusion.map(( a ) => a.sWritten ))
    .toEqual([ "{s-body}" ]);
});
