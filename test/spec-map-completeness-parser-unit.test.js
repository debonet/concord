"use strict";

const { faParseSpec } = require( "../scripts/spec-map-index.js" );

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
