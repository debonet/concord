"use strict";

const { fvaDefinitionForModel } = require(
  "../scripts/specification-definitions.js"
);

// @spec modules/module-df1928771e9f36ba/specs/specification-definitions.md
// @proves s-ly5nn3
// @proves s-43a71b
/* {#ut-zu79d4} */ test( "finds case-insensitive whole-word term uses outside code and its definition", () => {
  const aDefinition = {
    nBlock: 1,
    vnLine: [ 0 ],
    sText: "**Widget** — a reusable component"
  };
  const aLocalUse = {
    nBlock: 2,
    vnLine: [ 4 ],
    sText: "A Widget is useful. `Widget` is code.\n"
      + "```js\nWidget in a fence\n```\nwidgeting is not a use."
  };
  const aCrossSpecUse = {
    nBlock: 3,
    vnLine: [ 8 ],
    sText: "WIDGETS remain supported; widgeted is not a whole-word match."
  };
  const aModel = {
    vaMarker: [{
      sType: "d", sText: aDefinition.sText, sPath: "specs/a.md",
      nBlock: aDefinition.nBlock, nPosBlock: 0,
      nEndBlock: aDefinition.sText.length, bMalformed: false
    }],
    vaSpecParsed: [
      { sPath: "specs/a.md", vaBlock: [ aDefinition, aLocalUse ] },
      { sPath: "specs/b.md", vaBlock: [ aCrossSpecUse ] }
    ],
    aUseTextForBlock: new Map()
  };

  expect( fvaDefinitionForModel( aModel )[ 0 ].vaUse ).toEqual([
    { sPath: "specs/a.md", nLine: 5 },
    { sPath: "specs/b.md", nLine: 9 }
  ]);
});
