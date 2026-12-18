"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { createTransformer } = require( "../scripts/spec-coverage-transform.js" );
const { fsSha1, fsKeyMapFile } = require( "../scripts/spec-coverage-collect.js" );

// @proves s-m3tqg6
/* {#it-h5zbrq} */ test( "coverage transformation preserves original line positions and maps", async () => {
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
  const sPath = path.join( require("path").resolve(__dirname, "../../../test"), "../tmp/line-source.js" );
  const aResult = aTransformer.process( sSource, sPath, {
      instrument: true,
      config: { rootDir: path.join( require("path").resolve(__dirname, "../../../test"), ".." ) },
      configString: "fixture",
      supportsDynamicImport: true,
      supportsExportNamespaceFrom: true,
      supportsStaticESM: true,
      supportsTopLevelAwait: true
    }
  );
  const aContext = { __concordCoverageRecord: () => 0 };
  vm.runInNewContext( aResult.code, aContext );
  const aCoverage = aContext.__coverage__[ sPath ];
  expect( aCoverage.statementMap[ "0" ].start.line ).toBe( 2 );
  expect( aCoverage.statementMap[ "1" ].start.line ).toBe( 5 );
});

// @proves s-ybkabd
/* {#it-148gnx} */ test( "async transformer cache keys include the asynchronous inner key", async () => {
  const sDir = fs.mkdtempSync( path.join( require("path").resolve(__dirname, "../../../test"), "../tmp/transformer-cache-unit-" ));
  const sPluginPath = path.join( sDir, "inner-transformer.js" );
  fs.writeFileSync( sPluginPath, [
    "module.exports = {",
    "  async getCacheKeyAsync(){ return 'async-key'; }",
    "};",
    ""
  ].join( "\n" ));

  try{
    const aTransformer = await createTransformer({
      sPathInner: sPluginPath, xConfigInner: {}
    });
    const sSource = "const value = 1;\n";
    const sPath = path.join( sDir, "source.js" );
    const aOptions = {
      instrument: false,
      config: { rootDir: sDir },
      configString: "fixture"
    };
    const sActual = await aTransformer.getCacheKeyAsync( sSource, sPath, aOptions );
    const sExpected = fsSha1([
      "async-key",
      sSource,
      sPath,
      fsKeyMapFile( sSource, sPath ),
      aOptions.configString,
      "",
      fs.readFileSync( path.join( require("path").resolve(__dirname, "../../../test"), "../modules/module-df1928771e9f36ba/scripts/spec-coverage-transform.js" ), "utf8" )
        + fs.readFileSync( path.join(
          require("path").resolve(__dirname, "../../../test"), "../modules/module-df1928771e9f36ba/scripts/spec-coverage-transform-guard.js"
        ), "utf8" )
    ].join( "\0" ));

    expect( sActual ).toBe( sExpected );
  }
  finally{
    const sResolved = require.resolve( sPluginPath );
    delete require.cache[ sResolved ];
    fs.rmSync( sDir, { recursive: true, force: true });
  }
});
