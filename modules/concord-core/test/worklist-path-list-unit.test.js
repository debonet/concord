"use strict";

const { fvsWorkForText } = require( "../../../test/query-test-api.js" );

// @proves s-z7gbzu
/* {#ut-x72xja} */ test( "reads one relative implementation path per nonblank line", () => {
  expect( fvsWorkForText(
    "src/a.js\n\n  src/b/../c.js \n./src/d.js\n"
  )).toEqual([ "src/a.js", "src/c.js", "src/d.js" ]);
});
