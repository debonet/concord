"use strict";

const path = require( "path" );
const { createTransformer } = require(
  "../scripts/spec-coverage-transform.js"
);

// @proves s-m3tqg6
/* {#ut-bcdyma} */ test( "source instrumentation preserves original statement lines", async() => {
  const sDirRoot = path.join( __dirname, "../../.." );
  const sPath = path.join( sDirRoot, "tmp", "direct-source-instrumented.js" );
  const aTransformer = await createTransformer({
    sPathInner: null, xConfigInner: {}
  });
  const sSource = [
    "",
    "const value = 1;",
    "",
    "function readValue(){",
    "  return value;",
    "}",
    ""
  ].join( "\n" );
  const aResult = aTransformer.process( sSource, sPath, {
    instrument: true,
    config: { rootDir: sDirRoot },
    configString: "source-line-test",
    supportsDynamicImport: true,
    supportsExportNamespaceFrom: true,
    supportsStaticESM: true,
    supportsTopLevelAwait: true
  });
  expect( aResult.code ).toMatch(
    /statementMap:\s*\{\s*"0":\s*\{\s*start:\s*\{\s*line:\s*2/
  );
  expect( aResult.code ).toMatch(
    /"1":\s*\{\s*start:\s*\{\s*line:\s*5/
  );
});
