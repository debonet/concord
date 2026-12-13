"use strict";

const aIndex = require( "../scripts/spec-map-index.js" );
const { faParser } = require( "../scripts/spec-map-parser.js" );
const aParser = faParser({
  ...aIndex,
  fvaUnmarkedForBlocks: () => []
});

// @proves s-4zc32o
/* {#ut-7ewk1d} */ test( "the spec parser returns typed statement records", () => {
  const aParsed = aParser.faParseSpec({
    sPath: "specs/example.md",
    sText: "# Example\n\n## Rules\n\n* {#s-abc123} A requirement.\n"
  });
  expect( aParsed.vaMarker ).toContainEqual(expect.objectContaining({
    sId: "s-abc123", sPath: "specs/example.md"
  }));
  expect( aParsed.vaBlock ).toContainEqual(expect.objectContaining({
    sKind: "bullet"
  }));
});

// @proves s-4zc32o
/* {#ut-f37zbw} */ test( "the test parser returns typed test and link records", () => {
  const aParsed = aParser.faParseTest({
    sPath: "test/example.test.js",
    sText: "// @proves s-abc123\n"
      + "// @implements s-def456\n"
      + "/* {#ut-abcdef} */ test( \"works\", () => {} );\n"
  });
  expect( aParsed.vaCall ).toContainEqual(expect.objectContaining({
    sKind: "test", sName: "works"
  }));
  expect( aParsed.vaTestIdentity ).toContainEqual(expect.objectContaining({
    sId: "ut-abcdef"
  }));
  expect( aParsed.vaLink ).toContainEqual(expect.objectContaining({
    sId: "s-abc123"
  }));
  expect( aParsed.vaImplements ).toContainEqual(expect.objectContaining({
    sId: "s-def456"
  }));
});
