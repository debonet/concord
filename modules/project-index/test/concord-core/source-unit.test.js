"use strict";

const { faModel } = require( "../../scripts/relationship-index.js" );
const { fvaTestIdentityBad } = require(
  "../../scripts/test-identity-analysis.js"
);

const faModelForTestText = ( sText ) => faModel({
  vaSpec: [],
  vaTest: [{ sPath: "test/source.test.js", sText }]
});

// @proves s-pyrun7
/* {#ut-pyid01} */ test( "associates a Python identity before a decorator with its test declaration", () => {
  const aModel = faModel({ vaSpec: [], vaTest: [{
    sPath: "test/test_sample.py",
    sText: [
      "# {#ut-pyid02}",
      "@pytest.mark.parametrize('value', [1])",
      "def test_sample(value): pass",
      ""
    ].join( "\n" )
  }] });
  const [ aCall ] = aModel.vaTestParsed[ 0 ].vaCall;
  expect( aCall ).toMatchObject({
    nLine: 2, nIdentityLine: 1, sUnitId: "ut-pyid02", sTestKind: "unit"
  });
  expect( fvaTestIdentityBad( aModel )).toEqual([]);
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
