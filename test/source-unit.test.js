"use strict";

const { faModel } = require( "../scripts/relationship-index.js" );
const { faWorklistPageRenderers } = require(
  "../scripts/worklist-page-rendering.js"
);
const { fnRustBlockEnd } = require( "../scripts/languages/index.js" );

const aWorklistRenderers = faWorklistPageRenderers({
  asEntityForChar: () => "",
  fvtSpanForText: () => [],
  asWhyForReason: () => "",
  fsPlace: () => "",
  fasHashForTargets: () => [],
  fsOwnToolPath: () => ""
});

const faModelForTestText = ( sText ) => faModel({
  vaSpec: [],
  vaTest: [{ sPath: "test/source.test.js", sText }]
});

// @proves s-xctmyf
/* {#ut-o8pqox} */ test( "table templates stop at the first unescaped closing backtick", () => {
  const sText = [
    "test.each(`table`) ( `first`, () => {} );",
    "test.each(`table \\` continued`) ( `second`, () => {} );",
    "test( `after table`, () => {} );"
  ].join( "\n" );
  const aTest = faModelForTestText( sText ).vaTestParsed[ 0 ];
  expect( aTest.vaCall.filter(( aCall ) => aCall.sKind === "test")
    .map(( aCall ) => aCall.sName )).toEqual([
    "first", "second", "after table"
  ]);
  const aUnterminated = faModelForTestText(
    "test.each(`unterminated) ( `not a test`, () => {} );"
  ).vaTestParsed[ 0 ];
  expect( aUnterminated.vaCall.filter(( aCall ) => aCall.sKind === "test")
    .map(( aCall ) => aCall.sName )).toEqual([]);
});

// @proves s-cwbb50
/* {#ut-y9e2zh} */ test( "an unterminated name literal is rejected by the name reader", () => {
  const aTest = faModelForTestText([
    "test( \"unterminated name, () => {} );",
    "test( name without quotes, () => {} );",
    "test( \"complete name\", () => {} );"
  ].join( "\n" )).vaTestParsed[ 0 ];
  expect( aTest.vaCall.filter(( aCall ) => aCall.sKind === "test")
    .map(( aCall ) => aCall.sName )).toEqual([ "", "", "complete name" ]);
});

// @proves s-n4r9dw
/* {#ut-gyuigs} */ test( "a Rust block scan stops at its close or at end of source", () => {
  expect( fnRustBlockEnd( "fn a() { { } }", 7 )).toBe( 14 );
  expect( fnRustBlockEnd( "fn a() { { }", 7 )).toBe( 12 );
});

// @proves s-i5r6dl
/* {#ut-0bnaeg} */ test( "the worklist serialiser escapes JavaScript line separators", () => {
  const sScript = aWorklistRenderers.fsJsonForScript(
    "before\u2028after\u2029end"
  );
  expect( sScript ).toBe( '"before\\u2028after\\u2029end"' );
});

// @proves s-w75973
// @proves s-yt94mj
/* {#ut-27ttx9} */ test( "an interactive check target list is malformed even without an implementation reader", () => {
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
