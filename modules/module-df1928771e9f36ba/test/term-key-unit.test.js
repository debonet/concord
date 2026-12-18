"use strict";

const { fvaDefinitionForModel } = require(
  "../scripts/specification-definitions.js"
);

const faDefinition = ( sText, sPath, nBlock, nLine ) => ({
  sType: "d", sText, sPath, nBlock, nLine, nPosBlock: 0,
  nEndBlock: sText.length, bMalformed: false
});
const faModelForDefinitions = ( vaMarker ) => ({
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
// @spec specs/artifact-markers.md
// @proves s-atk0wi
// @proves s-43a71b
/* {#ut-6ywvpu} */ test( "duplicate term keys drop one leading article and normalize case", () => {
  const vaDefinition = fvaDefinitionForModel( faModelForDefinitions([
    faDefinition( "**The Widget** — first meaning.", "specs/a.md", 0, 1 ),
    faDefinition( "**widget** — duplicate meaning.", "specs/b.md", 1, 1 ),
    faDefinition( "**a GADGET** — third meaning.", "specs/c.md", 2, 1 ),
    faDefinition( "**gadget** — duplicate meaning.", "specs/d.md", 3, 1 ),
    faDefinition( "**An Engine** — fifth meaning.", "specs/e.md", 4, 1 ),
    faDefinition( "**engine** — duplicate meaning.", "specs/f.md", 5, 1 ),
    faDefinition( "**Theory** — separate meaning.", "specs/g.md", 6, 1 )
  ]));

  expect( vaDefinition.map(( aEntry ) => aEntry.sReason )).toEqual([
    "term The Widget also defined at specs/b.md:1",
    "term widget also defined at specs/a.md:1",
    "term a GADGET also defined at specs/d.md:1",
    "term gadget also defined at specs/c.md:1",
    "term An Engine also defined at specs/f.md:1",
    "term engine also defined at specs/e.md:1",
    null
  ]);
});
