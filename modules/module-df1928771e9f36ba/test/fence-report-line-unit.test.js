"use strict";

const { fsLineForFence } = require(
  "../scripts/diagnostic-markdown-fence-sections.js"
);

// @spec modules/module-df1928771e9f36ba/specs/diagnostic-markdown-fence-sections.md
// @proves s-du4nns
/* {#ut-agfber} */ test( "reports an unclosed fence by its opening line and text", () => {
  expect( fsLineForFence({
    sPath: "specs/a.md", nLine: 8, sText: "```javascript"
  })).toBe( "specs/a.md:8  ```javascript" );
});
