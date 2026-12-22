"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );

// @proves s-r1w009
/* {#ut-mg71hn} */ test( "TypeScript reading exposes static source dependencies", () => {
  const aReader = fCreateTypeScript({});
  const aResult = aReader.fvaDependencies({
    sPath: "src/entry.ts",
    sText: 'import { value } from "./value";\n'
      + 'export { other } from "./other";\n'
  });

  expect( aResult.bParsed ).toBe( true );
  expect( aResult.vaDependency ).toEqual([
    { sSpecifier: "./value", nLine: 1, sKind: "ImportDeclaration" },
    { sSpecifier: "./other", nLine: 2, sKind: "ExportNamedDeclaration" }
  ]);
  expect( aResult.vaUnexamined ).toEqual([]);
});
