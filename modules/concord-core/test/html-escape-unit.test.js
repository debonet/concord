"use strict";

const { fsHtmlEscaped } = require( "../../../test/query-test-api.js" );

// @proves s-4kpjgj
/* {#ut-9eu092} */ test( "escapes HTML characters while preserving plain text and markup punctuation", () => {
  expect( fsHtmlEscaped( "The `<dialog>` & \"x\" 'y' **kept**." )).toBe(
    "The `&lt;dialog&gt;` &amp; &quot;x&quot; &#39;y&#39; **kept**."
  );
  expect( fsHtmlEscaped( 42 )).toBe( "42" );
});
