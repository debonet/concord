"use strict";

const { faTreeSources } = require( "../scripts/tree.js" );

// @proves s-5siv85
// @proves s-4rpb0q
/* {#ut-kcqes5} */ test( "source data includes each declared test-unit identity at its marker", () => {
  const sText = [
    "/* {#ut-unit001} */ test( 'unit', () => {} );",
    "/* {#it-integ01} */ test( 'integration', () => {} );"
  ].join( "\n" );
  const aSource = faTreeSources({
    vaTestParsed: [{
      sPath: "test/example.test.js",
      sText,
      vaCall: [
        { sKind: "test", sTestKind: "unit", sUnitId: "ut-unit001" },
        { sKind: "test", sTestKind: "integration", sUnitId: "it-integ01" },
        { sKind: "test", sTestKind: "unit", sUnitId: "ut-missing" }
      ]
    }]
  }).get( "test/example.test.js" );

  expect( aSource.vaTag ).toEqual(expect.arrayContaining([
    expect.objectContaining({
      sToken: "#ut-unit001",
      nStart: sText.indexOf( "#ut-unit001" ),
      sNodeId: "tu:ut-unit001"
    }),
    expect.objectContaining({
      sToken: "#it-integ01",
      nStart: sText.indexOf( "#it-integ01" ),
      sNodeId: "tu:it-integ01"
    })
  ]));
  expect( aSource.vaTag.some(( aTag ) => aTag.sToken === "#ut-missing" ))
    .toBe( false );
});
