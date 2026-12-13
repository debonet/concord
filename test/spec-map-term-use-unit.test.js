"use strict";

const { fvaUseForTerm } = require( "../scripts/spec-map-index.js" );

// @proves s-ly5nn3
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
    vaSpecParsed: [
      { sPath: "specs/a.md", vaBlock: [ aDefinition, aLocalUse ] },
      { sPath: "specs/b.md", vaBlock: [ aCrossSpecUse ] }
    ],
    aUseTextForBlock: new Map()
  };

  expect( fvaUseForTerm( aModel, {
    sPath: "specs/a.md",
    nBlock: 1,
    nPosBlock: 0,
    nEndBlock: aDefinition.sText.length
  }, "Widget" )).toEqual([
    { sPath: "specs/a.md", nLine: 5 },
    { sPath: "specs/b.md", nLine: 9 }
  ]);
});
