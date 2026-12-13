"use strict";

const {
  fnAfterTemplate,
  fnRustBlockEnd,
  fsNameAt,
  fsJsonForScript,
  faModel,
  aFilesNone
} = require( "../scripts/spec-map-index.js" );

// @proves s-xctmyf
/* {#ut-o8pqox} */ test( "table templates stop at the first unescaped closing backtick", () => {
  expect( fnAfterTemplate( "`table` trailing", 0 ) ).toBe( 7 );
  expect( fnAfterTemplate( "`table \\` continued` trailing", 0 ) ).toBe( 20 );
  expect( fnAfterTemplate( "`table ${value}", 0 ) ).toBe( 15 );
});

// @proves s-cwbb50
/* {#ut-y9e2zh} */ test( "an unterminated name literal is rejected by the name reader", () => {
  expect( fsNameAt( "\"unterminated name", 0 )).toBeNull();
  expect( fsNameAt( "name without quotes", 0 )).toBeNull();
  expect( fsNameAt( "\"complete name\"", 0 )).toBe( "complete name" );
});

// @proves s-n4r9dw
/* {#ut-gyuigs} */ test( "a Rust block scan stops at its close or at end of source", () => {
  expect( fnRustBlockEnd( "fn a() { { } }", 7 )).toBe( 14 );
  expect( fnRustBlockEnd( "fn a() { { }", 7 )).toBe( 12 );
});

// @proves s-i5r6dl
/* {#ut-0bnaeg} */ test( "the worklist serialiser escapes JavaScript line separators", () => {
  const sScript = fsJsonForScript( "before\u2028after\u2029end" );
  expect( sScript ).toBe( '"before\\u2028after\\u2029end"' );
});

// @proves s-w75973
// @proves s-yt94mj
/* {#ut-27ttx9} */ test( "an interactive check target list is malformed even without an implementation reader", () => {
  expect( aFilesNone.fsKind( "src/missing.js" )).toBeNull();
  expect( aFilesNone.fsTextAt( "src/missing.js" )).toBeNull();
  expect( aFilesNone.fvsPathFile( "src" )).toEqual([]);
  expect( faModel({ vaSpec: [], vaTest: [] }).vaCodeRef ).toEqual([]);
  const aModel = faModel({
    vaSpec: [{
      sPath: "specs/a.md",
      sText: "# A\n\n* {#i-abc123 >src/missing.js} **Do:** open it. "
        + "**Look for:** a box.\n"
    }],
    vaTest: []
  });
  expect( aModel.aLines.vaCheck ).toHaveLength( 1 );
  expect( aModel.aLines.vaCheck[ 0 ].aMarker.vsReasonAttr ).toContain(
    "target list on a line of type interactive check (i)"
  );
});

// @proves s-jn9ps5
/* {#ut-lidb5s} */ test( "reads legacy test-unit identities from virtual sidecar directives", () => {
  const aModel = faModel({ vaSpec: [], vaTest: [{
    sPath: "test/side.test.js",
    sText: "test( \"works\", () => {} );\n",
    bSide: true,
    sPathSidecar: "test/side.test.js.concord",
    vaOverlayDirective: [
      { sText: "{#t-abc123}", nVirtualLine: 1 },
      { sText: "not a test identity", nVirtualLine: 3 }
    ]
  }] });
  expect( aModel.vaTestParsed[ 0 ].vaCall[ 0 ].sUnitId ).toBe( "t-abc123" );
  expect( aModel.vaTestParsed[ 0 ].vaTestIdentity ).toEqual([
    expect.objectContaining({ sId: "t-abc123", bSide: true })
  ]);
});
