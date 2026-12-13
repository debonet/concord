"use strict";

const { asEntityForChar } = require( "../scripts/spec-map-index.js" );

// @proves s-4kpjgj
/* {#ut-b6h68b} */ test( "spec text escapes each HTML-sensitive character", () => {
  expect( asEntityForChar ).toEqual({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  });
});
