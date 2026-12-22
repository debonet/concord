"use strict";

const { fvaDefinitionForModel } = require(
  "../scripts/specification-definitions.js"
);

const faDefinitionModel = ( sText ) => {
  const aMarker = {
    sType: "d", sText, sPath: "specs/definitions.md", nBlock: 0,
    nPosBlock: 0, nEndBlock: sText.length, bMalformed: false
  };
  return {
    vaMarker: [ aMarker ],
    vaSpecParsed: [{ sPath: aMarker.sPath, vaBlock: [{
      sText, nBlock: 0, vnLine: [ 0 ]
    }]}],
    aUseTextForBlock: new Map()
  };
};

// @spec specs/artifact-model.md
// @spec modules/module-df1928771e9f36ba/specs/specification-definitions.md
// @proves s-43a71b
// @proves s-bmgkci
// @proves s-fgmj0s
// @proves s-irjox3
/* {#ut-ktn8hp} */ test( "definition terms require bold names and nonempty meanings", () => {
  expect( fvaDefinitionForModel(
    faDefinitionModel( "** Widget: ** — a named part." )
  )[ 0 ]).toMatchObject({
    sReason: null, sTerm: "Widget", bForm: true
  });
  expect( fvaDefinitionForModel(
    faDefinitionModel( "**Widget.**: a named part." )
  )[ 0 ]).toMatchObject({
    sReason: null, sTerm: "Widget", bForm: true
  });
  expect( fvaDefinitionForModel(
    faDefinitionModel( "**Widget!** — a named part." )
  )[ 0 ]).toMatchObject({
    sReason: null, sTerm: "Widget!", bForm: true
  });
  expect( fvaDefinitionForModel(
    faDefinitionModel( "Widget — no bold term." )
  )[ 0 ]).toMatchObject({
    sReason: "definition does not open with its term in bold", bForm: false
  });
  expect( fvaDefinitionForModel(
    faDefinitionModel( "** ** — a meaning." )
  )[ 0 ]).toMatchObject({
    sReason: "definition with an empty term", bForm: false
  });
  expect( fvaDefinitionForModel(
    faDefinitionModel( "**Widget** — . " )
  )[ 0 ]).toMatchObject({
    sReason: "definition with an empty meaning", bForm: false
  });
});
