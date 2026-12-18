"use strict";

const { fsHtmlEscaped } = require( "../../../test/query-test-api.js" );

// @proves s-4kpjgj
/* {#ut-b6h68b} */ test( "spec text escapes each HTML-sensitive character", () => {
  expect( fsHtmlEscaped( `&<>'"` )).toBe( "&amp;&lt;&gt;&#39;&quot;" );
});
