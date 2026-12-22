"use strict";

const { fvaDefinitionForModel } = require(
  "../scripts/specification-definitions.js"
);

// @proves s-43a71b
// @proves s-atk0wi
// @proves s-c05xna
const faDefinitionModel = ( vsDefinition, vsUse ) => {
  const sPath = "specs/definitions.md";
  const vaMarker = vsDefinition.map(( sText, nBlock ) => ({
    sType: "d",
    sText,
    sPath,
    nBlock,
    nPosBlock: 0,
    nEndBlock: sText.length,
    bMalformed: false
  }));
  const vaBlock = vsDefinition.map(( sText, nBlock ) => ({
    sText, nBlock, vnLine: [ nBlock * 2 ]
  })).concat(vsUse.map(( sText, nUse ) => ({
    sText, nBlock: 100 + nUse, vnLine: [ 20 + nUse ]
  })));
  return {
    vaMarker,
    vaSpecParsed: [{ sPath, vaBlock }],
    aUseTextForBlock: new Map()
  };
};

/* {#ut-uskfwp} */ test( "requires a well-formed, unique, used definition term", () => {
  const [ aUsed ] = fvaDefinitionForModel( faDefinitionModel(
    [ "**Widget** a reusable component." ],
    [ "The widget appears when requested." ]
  ));
  expect( aUsed ).toMatchObject({
    sTerm: "Widget",
    bForm: true,
    sReason: null,
    bValid: true,
    vaUse: [{ sPath: "specs/definitions.md", nLine: 21 }]
  });

  const vaDuplicate = fvaDefinitionForModel( faDefinitionModel(
    [ "**A widget** the first definition.", "**WIDGET** the second definition." ],
    [ "A widget is useful." ]
  ));
  expect( vaDuplicate.map(( aEntry ) => aEntry.bValid )).toEqual([ false, false ]);
  expect( vaDuplicate[ 0 ].sReason ).toContain( "also defined at" );
  expect( vaDuplicate[ 1 ].sReason ).toContain( "also defined at" );

  const [ aUnused ] = fvaDefinitionForModel( faDefinitionModel(
    [ "**Unreferenced** a definition." ], []
  ));
  expect( aUnused.bForm ).toBe( true );
  expect( aUnused.bValid ).toBe( false );
  expect( aUnused.vaUse ).toEqual([]);

  const [ aMalformed ] = fvaDefinitionForModel( faDefinitionModel(
    [ "This definition has no bold term." ], []
  ));
  expect( aMalformed.bForm ).toBe( false );
  expect( aMalformed.bValid ).toBe( false );
});
