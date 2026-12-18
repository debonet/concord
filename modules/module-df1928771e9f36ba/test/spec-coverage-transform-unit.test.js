"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { createTransformer } = require( "../scripts/spec-coverage-transform.js" );
const { fsSha1, fsKeyMapFile } = require( "../scripts/spec-coverage-collect.js" );

// @proves s-m3tqg6
/* {#ut-cxr0nv} */ test( "source instrumentation adds counters to in-scope code", async () => {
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
  const sPath = path.join(
    __dirname, "../../../tmp/instrumented-unit.js"
  );
  const aResult = aTransformer.process( sSource, sPath, {
    instrument: true,
    config: { rootDir: path.join( __dirname, "../../.." ) },
    configString: "fixture",
    supportsDynamicImport: true,
    supportsExportNamespaceFrom: true,
    supportsStaticESM: true,
    supportsTopLevelAwait: true
  });
  expect( aResult.code ).toContain( "__concordCoverageRecord" );
  const aContext = { __concordCoverageRecord: () => 0 };
  vm.runInNewContext( aResult.code, aContext );
  const aCoverage = aContext.__coverage__[ sPath ];
  expect( aCoverage.s[ 0 ] ).toBe( 1 );
  expect( aCoverage.statementMap[ "0" ].start.line ).toBe( 2 );
  expect( aCoverage.statementMap[ "1" ].start.line ).toBe( 5 );
});

// @proves s-ybkabd
/* {#ut-mqr1w6} */ test( "async transformer cache key hashes the async inner key", async () => {
  const aTransformer = await createTransformer({
    sPathInner: null, xConfigInner: {}
  });
  aTransformer.fsKeyInnerAsync = async () => "async-key";
  const sSource = "const value = 1;\n";
  const sPath = path.join( __dirname, "../../../tmp/async-source.js" );
  const aOptions = {
    instrument: false,
    config: { rootDir: path.join( __dirname, "../../.." ) },
    configString: "fixture"
  };
  const sExpected = fsSha1([
    "async-key",
    sSource,
    sPath,
    fsKeyMapFile( sSource, sPath ),
    aOptions.configString,
    "",
    fs.readFileSync( path.join( __dirname, "../scripts/spec-coverage-transform.js" ), "utf8" )
      + fs.readFileSync( path.join(
        __dirname, "../scripts/spec-coverage-transform-guard.js"
      ), "utf8" )
  ].join( "\0" ));

  expect( await aTransformer.getCacheKeyAsync( sSource, sPath, aOptions )).toBe( sExpected );
});

// @proves s-ybkabd
/* {#ut-3gel76} */ test( "inner async transformer cache key is preferred and receives uninstrumented options", async () => {
  const aTransformer = await createTransformer({
    sPathInner: null, xConfigInner: { plugin: "configured" }
  });
  const vaCall = [];
  aTransformer.transformerInner = {
    getCacheKeyAsync: async ( ...aArgs ) => {
      vaCall.push([ "async", ...aArgs ]);
      return "inner-async-key";
    },
    getCacheKey: () => { throw new Error( "sync cache key should not run" ); }
  };
  const aOptions = {
    instrument: true,
    config: { rootDir: "/project" },
    transformerConfig: { caller: "value" }
  };

  await expect( aTransformer.fsKeyInnerAsync(
    "const value = 1;", "/project/src/value.js", aOptions
  )).resolves.toBe( "inner-async-key" );
  expect( vaCall ).toEqual([[ "async", "const value = 1;", "/project/src/value.js", {
    ...aOptions,
    instrument: false,
    transformerConfig: { plugin: "configured" }
  }]]);
});

// @proves s-q0tjx6
/* {#ut-dbote1} */ test( "async transformer processing uses processAsync and propagates its failure", async () => {
  const sDir = fs.mkdtempSync( path.join( __dirname, "../../../tmp/transformer-unit-" ));
  const sPluginPath = path.join( sDir, "inner-transformer.js" );
  fs.writeFileSync( sPluginPath, [
    "module.exports = {",
    "  process(){ throw new Error('sync entry point was used'); },",
    "  async processAsync( sSource ){",
    "    if( sSource === 'reject' ){ throw new Error('async transform failed'); }",
    "    return { code: 'async:' + sSource, map: null };",
    "  }",
    "};",
    ""
  ].join( "\n" ));

  try{
    const aTransformer = await createTransformer({
      sPathInner: sPluginPath, xConfigInner: {}
    });
    const aOptions = {
      instrument: false,
      config: { rootDir: sDir },
      configString: "fixture"
    };
    expect( await aTransformer.processAsync(
      "input", path.join( sDir, "source.js" ), aOptions
    )).toEqual({ code: "async:input", map: null });
    await expect( aTransformer.processAsync(
      "reject", path.join( sDir, "source.js" ), aOptions
    )).rejects.toThrow( "async transform failed" );
  }
  finally{
    const sResolved = require.resolve( sPluginPath );
    delete require.cache[ sResolved ];
    fs.rmSync( sDir, { recursive: true, force: true });
  }
});

// @proves s-q0tjx6
/* {#ut-iurvgw} */ test( "async inner processing prefers processAsync and propagates its failure", async () => {
  const aTransformer = await createTransformer({
    sPathInner: null, xConfigInner: { plugin: "configured" }
  });
  const vaCall = [];
  aTransformer.transformerInner = {
    processAsync: async ( ...aArgs ) => {
      vaCall.push( aArgs );
      if( aArgs[ 0 ] === "reject" ){ throw new Error( "async transform failed" ); }
      return { code: "async:" + aArgs[ 0 ], map: null };
    },
    process: () => { throw new Error( "sync entry point should not run" ); }
  };
  const aOptions = {
    instrument: true,
    config: { rootDir: "/project" },
    transformerConfig: { caller: "original" }
  };

  await expect( aTransformer.xProcessedInnerAsync(
    "input", "/project/src/input.js", aOptions
  )).resolves.toEqual({ code: "async:input", map: null });
  expect( vaCall ).toEqual([[
    "input", "/project/src/input.js", {
      ...aOptions,
      instrument: false,
      transformerConfig: { plugin: "configured" }
    }
  ]]);
  await expect( aTransformer.xProcessedInnerAsync(
    "reject", "/project/src/input.js", aOptions
  )).rejects.toThrow( "async transform failed" );
});
