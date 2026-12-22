"use strict";

const { fvaFenceUnclosed } = require(
  "../scripts/artifact-markdown-structure.js"
);

// @spec modules/module-df1928771e9f36ba/specs/diagnostic-markdown-fence-sections.md
// @proves s-du4nns
/* {#ut-p64d9l} */ test( "finds an unclosed fence and ignores closed or absent fences", () => {
  expect( fvaFenceUnclosed( "spec/a.md", [ "plain" ], [ "paragraph" ]) )
    .toEqual([]);
  expect( fvaFenceUnclosed( "spec/a.md", [ "~~~text", "inside", "~~~" ], [
    "fence", "fence", "fence"
  ])).toEqual([]);
  expect( fvaFenceUnclosed( "spec/a.md", [ "plain", "```js   ", "inside" ], [
    "paragraph", "fence", "fence"
  ])).toEqual([{
    sPath: "spec/a.md", nLine: 2, sText: "```js"
  }]);
});
