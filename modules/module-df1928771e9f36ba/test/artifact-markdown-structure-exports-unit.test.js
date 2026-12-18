"use strict";

// @spec modules/module-df1928771e9f36ba/specs/artifact-markdown-structure.md
// @proves s-2b8e41
/* {#ut-vv85ad} */ test( "exports the complete markdown structure interface", () => {
  expect( Object.keys( require(
    "../scripts/artifact-markdown-structure.js"
  )).sort()).toEqual([
    "faTextForBlock", "fbBlockEnds", "fbCompleteForLines", "fbInSpan",
    "fbLineInSpan", "fnColForLine", "fnLevelHeading", "fsFenceAfter",
    "fsKindForLine", "fsSlugForHeading", "fvaBlockForKind",
    "fvaFenceUnclosed", "fvsKindForLines", "fvsOpenAfter", "fvtSpanForText",
    "reBlockBullet", "reFenceClose", "reFenceOpen",
    "reH2Exempt", "reHeading", "reQuoteLead", "reSlugEdge", "reSlugGap",
    "reTableRow", "reTitle", "reWordChar"
  ]);
});
