"use strict";

const { fvaDefinitionForModel } = require(
  "../scripts/specification-definitions.js"
);

const faDefinition = ( sText, sPath, nBlock, nLine ) => ({
  sType: "d", sText, sPath, nBlock, nLine,
  nPosBlock: 0, nEndBlock: sText.length, bMalformed: false
});
const faDefinitionModel = ( vaMarker ) => ({
  vaMarker,
  vaSpecParsed: vaMarker.map(( aMarker ) => ({
    sPath: aMarker.sPath,
    vaBlock: [{
      sText: aMarker.sText, nBlock: aMarker.nBlock,
      vnLine: [ aMarker.nLine - 1 ]
    }]
  })),
  aUseTextForBlock: new Map()
});

// @spec modules/module-df1928771e9f36ba/specs/specification-definitions.md
// @proves s-atk0wi
// @proves s-43a71b
/* {#ut-ncxv4z} */ test( "duplicate term reason names every other definition", () => {
  const vaEntry = fvaDefinitionForModel( faDefinitionModel([
    faDefinition( "**The Widget** — first definition.", "specs/a.md", 0, 5 ),
    faDefinition( "**widget** — second definition.", "specs/b.md", 1, 7 ),
    faDefinition( "**WIDGET** — third definition.", "specs/c.md", 2, 11 )
  ]));

  expect( vaEntry.map(( aEntry ) => aEntry.sReason )).toEqual([
    "term The Widget also defined at specs/b.md:7, specs/c.md:11",
    "term widget also defined at specs/a.md:5, specs/c.md:11",
    "term WIDGET also defined at specs/a.md:5, specs/b.md:7"
  ]);
});
