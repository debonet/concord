"use strict";

const { fsTextForUse } = require( "../scripts/spec-map-index.js" );

// @proves s-ly5nn3
/* {#ut-g0tg83} */ test( "term-use text omits its own definition and Markdown code while caching shared blocks", () => {
  const sText = "Widget definition. Widget appears in prose; `Widget` inline.\n"
    + "```js\nWidget in fenced code\n```\n";
  const aBlock = { sText };
  const aModel = { aUseTextForBlock: new Map() };
  const sShared = fsTextForUse( aBlock, null, aModel );

  expect( sShared ).toBe( "Widget definition. Widget appears in prose; inline." );
  expect( aModel.aUseTextForBlock.get( aBlock )).toBe( sShared );
  expect( fsTextForUse( aBlock, null, aModel )).toBe( sShared );

  const aOwnMarker = { nPosBlock: 0, nEndBlock: "Widget definition.".length };
  expect( fsTextForUse( aBlock, aOwnMarker, aModel ))
    .toBe( "Widget appears in prose; inline." );
});
