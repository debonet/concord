"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require(
  "../scripts/artifact-reference-syntax.js"
);
const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });

const faMarkerForToken = ( sToken ) => faParseSpec({
  sPath: "specs/example.md",
  sText: `* {${sToken}} Statement text.\n`
}).vaMarker[ 0 ];

// @proves s-6dpng1
// @proves s-johg6m
// @proves s-ni7ark
// @proves s-xo5d9n
// @proves s-4m6qz8
// @proves s-8p4n1c
/* {#ut-7k5axf} */ test( "aggregates marker attribute validation reasons", () => {
  expect( faMarkerForToken( "#s-abcdef" ).vsReasonAttr ).toEqual( [] );
  expect( faMarkerForToken( "#s-abcdef parts=terminal,web" ).vsReasonAttr ).toEqual([
    "part list: --split-parts splits it into derived statements"
  ]);
  expect( faMarkerForToken( "#g-abcdef for=fixer probe" ).vsReasonAttr ).toEqual([
    "probe flag on a line of type guidance (g)"
  ]);
  expect( faMarkerForToken(
    "#p-abcdef >specs/a.md not-yet-implemented"
  ).vsReasonAttr ).toEqual([
    "not-yet-implemented flag on a line of type pointer (p)"
  ]);
  expect( faMarkerForToken(
    "#s-? not-yet-implemented"
  ).vsReasonAttr ).toEqual([
    "not-yet-implemented flag on a placeholder"
  ]);
  expect( faMarkerForToken( "#g-abcdef" ).vsReasonAttr ).toEqual([
    "guidance with no audience list"
  ]);
  expect( faMarkerForToken( "#g-abcdef for=" ).vsReasonAttr ).toEqual([
    "audience list holds an empty label"
  ]);
  expect( faMarkerForToken( "#g-abcdef for=bad_label" ).vsReasonAttr ).toEqual([
    "audience list holds a label in another form"
  ]);
  expect( faMarkerForToken(
    "#g-abcdef for=fixer,fixer"
  ).vsReasonAttr ).toEqual([
    "audience list names a label twice"
  ]);
  expect( faMarkerForToken( "#s-abcdef for=fixer" ).vsReasonAttr ).toEqual([
    "audience list on a line of type statement (s)"
  ]);
  expect( faMarkerForToken( "#s-abcdef surface=web" ).vsReasonAttr ).toEqual([
    "surface flag on a statement with no inclusion"
  ]);
  expect( faMarkerForToken(
    "#g-abcdef for=fixer via=other"
  ).vsReasonAttr ).toEqual([
    "via= value other is not prompt"
  ]);
  expect( faMarkerForToken(
    "#m-abcdef superseded-by=bad-id"
  ).vsReasonAttr ).toEqual([
    "superseded-by must name a complete motive id"
  ]);
});
