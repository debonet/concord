"use strict";

const { fvaDefinitionForModel } = require(
  "../scripts/specification-definitions.js"
);

// @spec modules/module-df1928771e9f36ba/specs/specification-definitions.md
// @proves s-ly5nn3
// @proves s-43a71b
/* {#ut-g0tg83} */ test( "term-use text omits its own definition and Markdown code while caching shared blocks", () => {
  const sText = "Widget definition. Widget appears in prose; `Widget` inline.\n"
    + "```js\nWidget in fenced code\n```\n";
  const sDefinition = "**Widget** — a reusable component.";
  const aMarker = {
    sType: "d", sText: sDefinition, sPath: "specs/terms.md", nBlock: 0,
    nPosBlock: 0, nEndBlock: sDefinition.length, bMalformed: false
  };
  const aSharedBlock = { sText, nBlock: 1, vnLine: [ 3 ] };
  const aModel = {
    vaMarker: [ aMarker ],
    vaSpecParsed: [{
      sPath: aMarker.sPath,
      vaBlock: [
        { sText: sDefinition, nBlock: 0, vnLine: [ 0 ] }, aSharedBlock
      ]
    }],
    aUseTextForBlock: new Map()
  };

  const [ aEntry ] = fvaDefinitionForModel( aModel );
  expect( aEntry.vaUse ).toEqual([{ sPath: "specs/terms.md", nLine: 4 }]);
  expect( aModel.aUseTextForBlock.has( aSharedBlock )).toBe( true );
  expect( aEntry.vaUse ).toHaveLength( 1 );
});
