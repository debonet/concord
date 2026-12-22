"use strict";

const { fvaDefinitionForModel } = require(
  "../scripts/specification-definitions.js"
);

const faDefinitionModel = ( sTerm, sUse ) => {
  const sText = "**" + sTerm + "** — a named term.";
  const aMarker = {
    sType: "d", sText, sPath: "specs/terms.md", nBlock: 0,
    nPosBlock: 0, nEndBlock: sText.length, bMalformed: false
  };
  return {
    vaMarker: [ aMarker ],
    vaSpecParsed: [{ sPath: aMarker.sPath, vaBlock: [
      { sText, nBlock: 0, vnLine: [ 0 ] },
      { sText: sUse, nBlock: 1, vnLine: [ 2 ] }
    ]}],
    aUseTextForBlock: new Map()
  };
};

// @spec modules/module-df1928771e9f36ba/specs/specification-definitions.md
// @proves s-ly5nn3
// @proves s-43a71b
/* {#ut-47rtnw} */ test( "term matching handles case, one optional plural, Unicode boundaries, and punctuation", () => {
  const faHasUse = ( sTerm, sUse ) => fvaDefinitionForModel(
    faDefinitionModel( sTerm, sUse )
  )[ 0 ].vaUse.length > 0;
  const vaWidget = [
    [ "widget", true ], [ "WIDGETS", true ], [ "widgeting", false ],
    [ "xWidget", false ], [ "Widget2", false ], [ "Widgeté", false ],
    [ "Widgetss", false ]
  ];
  vaWidget.forEach(([ sText, bExpected ]) => {
    expect( faHasUse( "Widget", sText )).toBe( bExpected );
  });

  expect( faHasUse( "C++", "C++" )).toBe( true );
  expect( faHasUse( "C++", "c++s" )).toBe( true );
  expect( faHasUse( "C++", "xC++" )).toBe( false );
  expect( faHasUse( "C++", "C++2" )).toBe( false );
});
