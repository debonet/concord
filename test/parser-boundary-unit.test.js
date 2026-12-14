"use strict";

const fs = require( "fs" );
const aArtifactParserModule = require( "../scripts/artifact-parser.js" );
const { faParser } = aArtifactParserModule;
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require(
  "../scripts/artifact-reference-syntax.js"
);
const aParser = faParser({ aMarkdownStructure, aReferenceSyntax });

// @proves s-12f8a3
// @proves s-5a2d71
/* {#ut-abc123} */ test( "the parser factory is exported and accepts named providers", () => {
  expect( aArtifactParserModule ).toEqual({ faParser: expect.any( Function ) });
  expect(() => faParser({ aMarkdownStructure, aReferenceSyntax })).not.toThrow();
});

// @proves s-1e92cb
// @proves s-63cb8e
/* {#ut-7mqbor} */ test( "the parser factory returns the faParseSpec operation", () => {
  const aNamedParser = faParser({ aMarkdownStructure, aReferenceSyntax });
  expect( aNamedParser ).toEqual({ faParseSpec: expect.any( Function ) });
});

// @proves s-3da8c1
// @proves s-65d3a4
/* {#ut-eh8z0s} */ test( "faParseSpec consumes the injected reference syntax", () => {
  const faTokenAt = jest.fn( aReferenceSyntax.faTokenAt );
  const aNamedParser = faParser({
    aMarkdownStructure,
    aReferenceSyntax: { ...aReferenceSyntax, faTokenAt }
  });

  aNamedParser.faParseSpec({
    sPath: "specs/example.md",
    sText: "# Example\n\n* {#s-abc123} A requirement.\n"
  });

  expect( faTokenAt ).toHaveBeenCalledTimes( 1 );
});

// @proves s-65d3a4
// @proves s-8f7a24
// @proves s-4h7j2k
/* {#ut-7ewk1d} */ test( "faParseSpec returns typed statement records with source locations", () => {
  const aParsed = aParser.faParseSpec({
    sPath: "specs/example.md",
    sText: "# Example\n\n## Rules\n\n* {#s-abc123} A requirement.\n"
      + "* An unmarked obligation.\n"
  });
  expect( aParsed ).toMatchObject({
    sPath: "specs/example.md",
    vaMarker: [ expect.objectContaining({
      sId: "s-abc123", sPath: "specs/example.md", nLine: 5,
      sText: "A requirement."
    }) ]
  });
  expect( aParsed.vaBlock ).toContainEqual(expect.objectContaining({
    sKind: "bullet"
  }));
  expect( aParsed.vaUnmarked ).toContainEqual(expect.objectContaining({
    sPath: "specs/example.md", nLine: 6
  }));
});

// @proves s-pbmpz2
/* {#ut-aqi2wu} */ test( "parsing does not inspect command arguments, write files, or render output", () => {
  const aArgv = Object.getOwnPropertyDescriptor( process, "argv" );
  const aReadFile = jest.spyOn( fs, "writeFileSync" );
  const aAppendFile = jest.spyOn( fs, "appendFileSync" );
  const aLog = jest.spyOn( console, "log" ).mockImplementation(() => {});
  const aError = jest.spyOn( console, "error" ).mockImplementation(() => {});
  let cArgvRead = 0;
  Object.defineProperty( process, "argv", {
    configurable: true,
    enumerable: aArgv.enumerable,
    get: () => { cArgvRead++; return aArgv.value; }
  });
  try{
    expect( aParser.faParseSpec({
      sPath: "specs/example.md",
      sText: "# Example\n\n## Rules\n\n* {#s-abc123} A requirement.\n"
    }).vaMarker ).toHaveLength( 1 );
  } finally {
    Object.defineProperty( process, "argv", aArgv );
    aReadFile.mockRestore();
    aAppendFile.mockRestore();
    aLog.mockRestore();
    aError.mockRestore();
  }
  expect( cArgvRead ).toBe( 0 );
  expect( aReadFile ).not.toHaveBeenCalled();
  expect( aAppendFile ).not.toHaveBeenCalled();
  expect( aLog ).not.toHaveBeenCalled();
  expect( aError ).not.toHaveBeenCalled();
});
