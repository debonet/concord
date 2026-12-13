"use strict";

const assert = require( "node:assert/strict" );
const fJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-0fwl0f
/* {#it-tadl5f} */ test( "JavaScript file reader exposes source dependency references", () => {
  const fReader = fJavaScript({});
  assert.deepStrictEqual( fReader.fvaDependencies({
    sPath: "src/a.js", sText: 'import "./local.js";\n'
  }).vaDependency, [
    { sSpecifier: "./local.js", nLine: 1, sKind: "ImportDeclaration" }
  ]);
});
