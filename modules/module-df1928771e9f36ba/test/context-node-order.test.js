// @spec modules/module-df1928771e9f36ba/specs/context.md
"use strict";

const assert = require( "assert" );
const { fvaNodesOrdered } = require( "../scripts/context.js" );

// @proves s-mx8w34
/* {#ut-jgwpm4} */ test( "context nodes sort by distance, type, motive match, then key", () => {
  const vaNode = [
    { nDistance: 1, sType: "c", sKey: "z-code" },
    { nDistance: 1, sType: "m", sKey: "z-high", nIntentMatch: 3 },
    { nDistance: 0, sType: "c", sKey: "near-code" },
    { nDistance: 1, sType: "t", sKey: "unit" },
    { nDistance: 1, sType: "m", sKey: "a-low", nIntentMatch: 1 },
    { nDistance: 1, sType: "s", sKey: "z-statement" },
    { nDistance: 1, sType: "m", sKey: "a-high", nIntentMatch: 3 },
    { nDistance: 1, sType: "s", sKey: "a-statement" },
    { nDistance: 1, sType: "c", sKey: "a-code" }
  ];

  assert.deepStrictEqual(
    fvaNodesOrdered( vaNode ).map(( aNode ) => aNode.sKey ),
    [
      "near-code", "a-high", "z-high", "a-low", "a-statement",
      "z-statement", "unit", "a-code", "z-code"
    ]
  );
});
