"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require( "../scripts/artifact-reference-syntax.js" );

const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });
const faParseBody = ( sText ) => faParseSpec({
  sPath: "specs/sample.md",
  sText: "# Sample\n\n## Setup\n\n" + sText
});

// @proves s-eab7vh
// @proves s-8yzzoh
// @proves s-ilmml1
/* {#ut-wz476i} */ test( "maps every marker type to the text through the next marker", () => {
  const sText = [
    "{#s-aaaaaa} statement. {#p-bbbbbb} pointer. {#d-cccccc} definition.",
    "{#m-dddddd} motive. {#i-eeeeee} check. {#g-ffffff} guidance."
  ].join( " " );
  const vaMarker = faParseBody( sText ).vaMarker;

  expect( vaMarker.map(( aMarker ) => aMarker.sType )).toEqual([
    "s", "p", "d", "m", "i", "g"
  ]);
  expect( vaMarker.map(( aMarker ) => aMarker.sId )).toEqual([
    "s-aaaaaa", "p-bbbbbb", "d-cccccc", "m-dddddd", "i-eeeeee",
    "g-ffffff"
  ]);
  expect( vaMarker.map(( aMarker ) => aMarker.sText )).toEqual([
    "statement.", "pointer.", "definition.", "motive.", "check.",
    "guidance."
  ]);
});

// @proves s-ilmml1
/* {#ut-5gx7od} */ test( "treats marker syntax as a boundary and ignores marker-like code spans", () => {
  const aWithMarker = faParseBody(
    "Unmarked words {#s-aaaaaa} covered statement."
  );
  expect( aWithMarker.vaMarker.map(( aMarker ) => aMarker.sText ))
    .toEqual([ "covered statement." ]);
  expect( aWithMarker.vaUnmarked.map(( aEntry ) => aEntry.sWords ))
    .toEqual([ "Unmarked words" ]);

  const aCodeSpan = faParseBody(
    "A code span `contains {#s-aaaaaa}` but no active marker."
  );
  expect( aCodeSpan.vaMarker ).toEqual([]);
  expect( aCodeSpan.vaUnmarked.map(( aEntry ) => aEntry.sWords ))
    .toEqual([ "A code span `contains {#s-aaaaaa}` but no active" ]);
});

// @proves s-tv24sx
/* {#ut-t697u4} */ test( "tracks level-two heading context and resets it at a title", () => {
  const aParsed = faParseSpec({
    sPath: "specs/sample.md",
    sText: [
      "# Intro", "intro text", "## Setup", "", "purpose text",
      "## API", "", "api text", "# Next", "next text", "## Required",
      "", "required text"
    ].join( "\n" )
  });

  expect( aParsed.vaUnmarked.map(( aEntry ) => [
    aEntry.nLine, aEntry.sWords
  ])).toEqual([
    [ 5, "purpose text" ], [ 8, "api text" ], [ 10, "next text" ],
    [ 13, "required text" ]
  ]);
});
