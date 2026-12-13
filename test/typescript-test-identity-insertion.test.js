"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript" );

// @proves s-ai27le
// @proves s-ke7dcy
/* {#ut-83101u} */ test( "TypeScript identity insertion prefixes the declared test call", () => {
  const aReader = fCreateTypeScript({});
  const sSource = 'const before = true;\ntest( "works", () => {} );\n';
  const nCallStart = sSource.indexOf( "test(" );

  expect( aReader.fInsertTestIdentity(
    sSource, { nStart: nCallStart }, "ut-abc123"
  )).toBe(
    'const before = true;\n/* {#ut-abc123} */ test( "works", () => {} );\n'
  );
});

// @proves s-ai27le
// @proves s-ke7dcy
/* {#ut-udp25f} */ test( "TypeScript identity insertion returns updated source", () => {
  const aReader = fCreateTypeScript({});
  const sSource = 'const before = true;\ntest( "works", () => {} );\n';
  const nCallStart = sSource.indexOf( "test(" );

  expect( aReader.fInsertTestIdentity(
    sSource, { nStart: nCallStart }, "ut-abc123"
  )).toBe(
    'const before = true;\n/* {#ut-abc123} */ test( "works", () => {} );\n'
  );
});
