"use strict";

const path = require( "path" );
const vm = require( "vm" );
const { createTransformer } = require(
  "../scripts/spec-coverage-transform.js"
);

// @proves s-m3tqg6
/* {#it-mqkual} */ test( "instrumentation retains original source line numbers", async () => {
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
  const sPath = path.join( require("path").resolve(__dirname, "../../../test"), "../tmp/line-source-helper.js" );
  const aResult = aTransformer.process( sSource, sPath, {
    instrument: true,
    config: { rootDir: path.join( require("path").resolve(__dirname, "../../../test"), ".." ) },
    configString: "fixture",
    supportsDynamicImport: true,
    supportsExportNamespaceFrom: true,
    supportsStaticESM: true,
    supportsTopLevelAwait: true
  });
  const aContext = { __concordCoverageRecord: () => 0 };
  vm.runInNewContext( aResult.code, aContext );
  const aCoverage = aContext.__coverage__[ sPath ];
  expect( aCoverage.statementMap[ "0" ].start.line ).toBe( 2 );
  expect( aCoverage.statementMap[ "1" ].start.line ).toBe( 5 );
});
