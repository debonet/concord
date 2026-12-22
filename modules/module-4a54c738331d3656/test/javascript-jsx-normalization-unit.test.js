"use strict";

const fCreateJavaScript = require( "../scripts/languages/javascript.js" );
const { fsCodeNormal } = require(
  "../../module-df1928771e9f36ba/project-index/scripts/code-text-normalization.js"
);

// @proves s-yu9dcv
// @proves s-ytxfg0
// @proves s-xg7vjk
/* {#ut-vlkuc4} */ test( "JavaScript JSX normalization collapses text whitespace and preserves attribute values", () => {
  const aReader = fCreateJavaScript({ fsCodeNormal });
  const sSource = "const e = <p title=\"a  b\">Hello ,\n    world</p>;";

  expect( aReader.fsNormal( "src/example.jsx", sSource ))
    .toBe( 'const e=<p title="a  b">Hello , world</p>;' );
});
