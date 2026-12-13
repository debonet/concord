"use strict";

const { fsLineForFence } = require( "./spec-map-report-api.js" );

// @spec specs/spec-map.md
// @proves s-du4nns
/* {#ut-agfber} */ test( "reports an unclosed fence by its opening line and text", () => {
  expect( fsLineForFence({
    sPath: "specs/a.md", nLine: 8, sText: "```javascript"
  })).toBe( "specs/a.md:8  ```javascript" );
});
