// @spec specs/spec-map.md
// @spec specs/concord-process.md

"use strict";

const { faParseTest } = require( "../scripts/spec-map-index.js" );

// @proves s-4o88k8
// @proves s-3klfsj
// @proves s-eawgvu
// @proves s-62b8ec
/* {#ut-kzjkmk} */ test( "parses comment links while test names remain ordinary text", () => {
  const sText = [
    "// @proves s-abc123@1234567",
    "test(\"s-def456 is only a test name\", () => {});",
    "const value = \"// @guards s-fff999@0000000\";",
    "/* @guards s-eee888@0000000 */",
    "// @guards s-ghi789@abcdef0",
    "test(\"a second test\", () => {});",
    "// @tested-by test/other.test.js",
    "// @checks i-jkl012@0102030",
    ""
  ].join( "\n" );
  const aParsed = faParseTest({ sPath: "test/parser.test.js", sText });

  expect( aParsed.vaCall.map(( aCall ) => aCall.sName)).toEqual([
    "s-def456 is only a test name", "a second test"
  ]);
  expect( aParsed.vaLink.map(( aLink ) => aLink.sId )).toEqual([ "s-abc123" ]);
  expect( aParsed.vaGuard.map(( aGuard ) => aGuard.sId )).toEqual([ "s-ghi789" ]);
  expect( aParsed.vaRefMisplaced.map(( aRef ) => [ aRef.sKind, aRef.nLine ]))
    .toEqual([ [ "tested-by", 7 ], [ "checks", 8 ] ]);
});

// @proves s-rkbz86
// @proves s-fiabr2
// @proves s-k3nucf
/* {#ut-data8a} */ test( "parses test and implementation links in a Rust test file outside src", () => {
  const sText = [
    "// @spec specs/a.md",
    "// @proves s-abc123@1234567",
    "#[test]",
    "fn rust_example() {}",
    "mod nested {",
    "  // @implements s-abc123@1234567",
    "  #[test]",
    "  fn nested_example() {}",
    "}",
    ""
  ].join( "\n" );
  const aParsed = faParseTest({ sPath: "elsewhere/rust.test.rs", sText });

  expect( aParsed.vaCall.map(( aCall ) => [ aCall.sKind, aCall.sName ])).toEqual([
    [ "test", "rust_example" ], [ "describe", "nested" ],
    [ "test", "nested_example" ]
  ]);
  expect( aParsed.vaLink.map(( aLink ) => aLink.sId )).toEqual([ "s-abc123" ]);
  expect( aParsed.vaImplements.map(( aLink ) => [
    aLink.sId, aLink.nSourceStartLine, aLink.nSourceEndLine
  ])).toEqual([ [ "s-abc123", 7, 10 ] ]);
});

// @proves s-9ho983
// @proves s-obz7rg
// @proves s-sy7274
// @proves s-tw3l62
// @proves s-cs9i6p
/* {#ut-fdwrt2} */ test( "keeps test implementations region-scoped and reports misplaced links", () => {
  const sText = [
    "// @proves s-abc123@1234567",
    "test(\"prover\", () => {});",
    "  // @proves s-def456@1234567",
    "  test(\"nested prover\", () => {});",
    "// @proves s-ghi789@1234567",
    "test(\"replacement prover\", () => {});",
    "// @guards s-abc123@1234567",
    "test(\"guard\", () => {});",
    "  // @guards s-def456@1234567",
    "  test(\"nested guard\", () => {});",
    "// @guards s-ghi789@1234567",
    "test(\"replacement guard\", () => {});",
    "// @implements s-abc123@1234567",
    "test(\"implementation region\", () => {});",
    "// @tested-by test/another.test.js",
    "// @checks i-def456@abcdef0",
    ""
  ].join( "\n" );
  const aParsed = faParseTest({ sPath: "test/implementation.test.js", sText });

  expect( aParsed.vaLink.map(( aLink ) => [
    aLink.sId, aLink.nSourceStartLine, aLink.nSourceEndLine
  ])).toEqual([
    [ "s-abc123", 2, 5 ], [ "s-def456", 4, 5 ], [ "s-ghi789", 6, 17 ]
  ]);
  expect( aParsed.vaGuard.map(( aGuard ) => [
    aGuard.sId, aGuard.nSourceStartLine, aGuard.nSourceEndLine
  ])).toEqual([
    [ "s-abc123", 8, 11 ], [ "s-def456", 10, 11 ], [ "s-ghi789", 12, 17 ]
  ]);
  expect( aParsed.vaImplements.map(( aLink ) => [
    aLink.sId, aLink.nSourceStartLine, aLink.nSourceEndLine, aLink.bFileWide
  ])).toEqual([ [ "s-abc123", 14, 17, false ] ]);
  expect( aParsed.vaRefMisplaced.map(( aRef ) => [ aRef.sKind, aRef.nLine ]))
    .toEqual([ [ "tested-by", 15 ], [ "checks", 16 ] ]);
});
