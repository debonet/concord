"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { transformSync } = require( "@babel/core" );
const pluginIstanbul = require( "babel-plugin-istanbul" ).default;
const { fpluginCounterGuard } = require(
  "../scripts/spec-coverage-transform.js"
);

// @proves s-m3tqg6
/* {#ut-bcdyma} */ test( "source instrumentation preserves original statement lines", () => {
  const sScript = fs.readFileSync(
    path.join( __dirname, "../scripts/spec-coverage-transform.js" ), "utf8"
  );
  const nStart = sScript.indexOf( "const fsSourceInstrumented = (" );
  const nEnd = sScript.indexOf( "\n};", nStart ) + 3;
  const sFunction = sScript.slice( nStart, nEnd );
  expect( nStart ).toBeGreaterThanOrEqual( 0 );
  expect( sFunction ).toMatch( /const fsSourceInstrumented/ );

  const sDirRoot = path.join( __dirname, "../../.." );
  const sPath = path.join( sDirRoot, "tmp", "direct-source-instrumented.js" );
  const fvxPluginForRoot = ( sRoot, xMap, sFile ) => [
    [ pluginIstanbul, {
      compact: false,
      cwd: sRoot,
      exclude: [],
      extension: false,
      inputSourceMap: xMap,
      useInlineSourceMaps: false
    }],
    [ fpluginCounterGuard, { sPath: sFile }]
  ];
  const aContext = {
    transformSync,
    vsParserPlugin: [],
    fxMapOwn: () => null,
    fvxPluginForRoot,
    module: { exports: null }
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = fsSourceInstrumented;", aContext );
  const fsInstrumented = aContext.module.exports;
  const sSource = [
    "",
    "const value = 1;",
    "",
    "function readValue(){",
    "  return value;",
    "}",
    ""
  ].join( "\n" );
  const sOutput = fsInstrumented( sSource, sPath, {
    config: { rootDir: sDirRoot }
  });
  const aCoverageContext = { __concordCoverageRecord: () => 0 };
  vm.runInNewContext( sOutput, aCoverageContext );
  const aCoverage = aCoverageContext.__coverage__[ sPath ];

  expect( aCoverage.statementMap[ "0" ].start.line ).toBe( 2 );
  expect( aCoverage.statementMap[ "1" ].start.line ).toBe( 5 );
});
