"use strict";

const { faParser } = require( "../../artifact-model/scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../../artifact-model/scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );
const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );
const { faParseSpec } = faParser({
  aMarkdownStructure: { ...aMarkdownStructure, fvnLineStart },
  aReferenceSyntax
});

// @proves s-tv24sx
/* {#it-ljun1t} */ test( "spec parsing reports completeness and only unmarked statement-shaped blocks", () => {
  const aParsed = faParseSpec({
    sPath: "specs/example.md",
    sText: [
      "# Example", "", "Statement ids: complete", "", "## API", "",
      "* {#s-abc123} Marked behavior.", "* Unmarked behavior.", "* Category:",
      "", "| table | row |", "", "```text", "fenced prose", "```", "",
      "## Purpose", "", "* Purpose prose.", "", "## Dependencies", "",
      "* Dependency prose.", "", "## Purposeful", "",
      "* A heading beginning with, but not named, Purpose is in scope."
    ].join( "\n" )
  });

  expect( aParsed.bComplete ).toBe( true );
  expect( aParsed.vaUnmarked ).toEqual([
    {
      sPath: "specs/example.md", nLine: 8, sWords: "Unmarked behavior."
    },
    {
      sPath: "specs/example.md", nLine: 27,
      sWords: "A heading beginning with, but not named, Purpose"
    }
  ]);

  expect( faParseSpec({
    sPath: "specs/example.md",
    sText: "# Example\n\nIntro before marker.\n\nStatement ids: complete\n"
  }).bComplete ).toBe( false );
  expect( faParseSpec({
    sPath: "specs/example.md", sText: "Statement ids: complete\n"
  }).bComplete ).toBe( false );
});
