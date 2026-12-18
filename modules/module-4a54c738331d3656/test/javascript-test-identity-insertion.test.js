"use strict";

const fCreateJavaScript = require( "../scripts/languages/javascript.js" );
const aJavaScript = fCreateJavaScript({});

// @proves s-6k8w9p
// @proves s-ke7dcy
/* {#ut-sp9eq1} */ test( "JavaScript identity insertion prefixes the test call", () => {
  const sText = 'const ready = true;\ntest( "works", () => {} );\n';
  const nCallStart = sText.indexOf( "test(" );

  expect( aJavaScript.fInsertTestIdentity(
    sText, { nStart: nCallStart }, "ut-abc123"
  )).toBe(
    'const ready = true;\n/* {#ut-abc123} */ test( "works", () => {} );\n'
  );
});
