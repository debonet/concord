"use strict";

const { fsJsonForHtml } = require( "../scripts/tree.js" );

// @proves s-wtqhwy
/* {#ut-yqmaah} */ test( "escapes HTML-sensitive text before embedding graph JSON in a page", () => {
  const sText = "</script><>&\u2028\u2029";
  const sJson = fsJsonForHtml({ text: sText });

  expect( sJson ).toBe(
    '{"text":"\\u003c/script\\u003e\\u003c\\u003e\\u0026\\u2028\\u2029"}'
  );
  expect( JSON.parse( sJson )).toEqual({ text: sText });
});
