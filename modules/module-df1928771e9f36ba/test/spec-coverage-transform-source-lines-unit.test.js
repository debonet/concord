"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { createTransformer } = require(
  "../scripts/spec-coverage-transform.js"
);
const { transformSync } = require( "@babel/core" );
const pluginIstanbul = require( "babel-plugin-istanbul" ).default;
const { fpluginCounterGuard } = require( "../scripts/spec-coverage-transform.js" );

// @proves s-m3tqg6
/* {#ut-g2oxmf} */ test( "faInstrumented keeps instrumented statements on original source lines", () => {
  const sScript = fs.readFileSync(
    path.join( __dirname, "../scripts/spec-coverage-transform.js" ), "utf8"
  );
  const nStart = sScript.indexOf( "const faInstrumented = (" );
  const nEnd = sScript.indexOf( "\n};", nStart ) + 3;
  const sFunction = sScript.slice( nStart, nEnd );
  expect( nStart ).toBeGreaterThanOrEqual( 0 );
  expect( sFunction ).toMatch( /const faInstrumented/ );

  const sDirRoot = path.join( __dirname, "../../.." );
  const sPath = path.join( sDirRoot, "tmp", "direct-instrumented.js" );
  const fvxPluginForRoot = ( sRoot, xMapInput, sFile ) => [
    [ pluginIstanbul, {
      compact: false,
      cwd: sRoot,
      exclude: [],
      extension: false,
      inputSourceMap: xMapInput,
      useInlineSourceMaps: false
    }],
    [ fpluginCounterGuard, { sPath: sFile }]
  ];
  const aContext = {
    transformSync,
    fvxPluginForRoot,
    faOutputForResult: ( aResult ) => aResult,
    module: { exports: null }
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = faInstrumented;", aContext );
  const fInstrumented = aContext.module.exports;
  const sSource = [
    "",
    "const value = 1;",
    "",
    "function readValue(){",
    "  return value;",
    "}",
    ""
  ].join( "\n" );
  const aResult = fInstrumented({
    aInput: { code: sSource, map: null },
    bMapAlways: false,
    sPath,
    aOptions: {
      config: { rootDir: sDirRoot },
      supportsDynamicImport: true,
      supportsExportNamespaceFrom: true,
      supportsStaticESM: true,
      supportsTopLevelAwait: true
    }
  });
  const aCoverageContext = { __concordCoverageRecord: () => 0 };
  vm.runInNewContext( aResult.code, aCoverageContext );
  const aCoverage = aCoverageContext.__coverage__[ sPath ];

  expect( aCoverage.statementMap[ "0" ].start.line ).toBe( 2 );
  expect( aCoverage.statementMap[ "1" ].start.line ).toBe( 5 );
});

// @proves s-m3tqg6
/* {#ut-kou376} */ test( "instrumentation output preserves a supplied source map", () => {
  const { faOutputForResult } = require(
    "../scripts/spec-coverage-transform.js"
  );
  const aInput = { code: "original", map: null };
  const aMap = {
    version: 3, sources: [ "original.js" ], names: [], mappings: "AAAA"
  };
  expect( faOutputForResult({ code: "transformed", map: aMap }, aInput ))
    .toEqual({ code: "transformed", map: aMap });
  expect( faOutputForResult( null, aInput )).toBe( aInput );
  expect( faOutputForResult({ code: null }, aInput )).toBe( aInput );
});
