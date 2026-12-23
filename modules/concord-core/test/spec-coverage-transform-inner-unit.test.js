"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { SourceMapGenerator } = require( "source-map" );
const { createTransformer } = require(
  "../scripts/spec-coverage-transform.js"
);
const {
  faRecordForResult, SourceIndex
} = require( "../scripts/spec-coverage-collect.js" );

// @proves s-m3tqg6
/* {#ut-td4pld} */ test( "sync inner transforms preserve original source line attribution", async () => {
  const sDir = fs.mkdtempSync( path.join( __dirname, "../../../tmp/inner-transform-" ));
  const sPathSource = path.join( sDir, "scripts", "shift.js" );
  const sPathInner = path.join( sDir, "inner-transformer.js" );
  const aMap = new SourceMapGenerator({ file: "shift.js" });
  aMap.addMapping({
    generated: { line: 2, column: 0 },
    original: { line: 1, column: 0 },
    source: "scripts/shift.js"
  });
  const aConfig = JSON.parse( fs.readFileSync(
    path.join( __dirname, "../../../concord.json" ), "utf8"
  ));
  aConfig.spec_directories = [ "specs" ];
  aConfig.coverage.source_directories = [ "scripts" ];
  delete aConfig.file_wide_relationship_exceptions;
  fs.writeFileSync( path.join( sDir, "concord.json" ),
    JSON.stringify( aConfig ));
  for( const sDirName of [ "specs", "intent", "guidance", "bin", "test" ]){
    fs.mkdirSync( path.join( sDir, sDirName ), { recursive: true });
  }
  fs.mkdirSync( path.dirname( sPathSource ), { recursive: true });
  fs.writeFileSync( sPathSource, "const value = 1;\n" );
  fs.writeFileSync( sPathInner, [
    "module.exports = {",
    "  process( sSource ){ return { code: '\\n' + sSource, map: "
      + JSON.stringify( aMap.toJSON()) + " }; },",
    "};",
    ""
  ].join( "\n" ));

  try{
    const aTransformer = await createTransformer({
      sPathInner, xConfigInner: {}
    });
    const aResult = aTransformer.process( "const value = 1;\n", sPathSource, {
      instrument: false,
      config: { rootDir: sDir },
      configString: "fixture"
    });
    const aRecord = faRecordForResult({
      sDirRoot: sDir,
      sSuite: "root",
      sPathTest: path.join( sDir, "test", "shift.test.js" ),
      aCoverage: { [ sPathSource ]: {
        statementMap: { 0: { start: { line: 2, column: 0 }}},
        s: { 0: 1 },
        inputSourceMap: aResult.map
      }},
      aWindow: null,
      index: new SourceIndex()
    });

    expect( aResult.code ).toBe( "\nconst value = 1;\n" );
    expect( aRecord.aFile ).toEqual(expect.objectContaining({
      "scripts/shift.js": { vnLine: [ 1 ], avnUnitForLine: { 1: [ -1 ]}}
    }));
  }
  finally{
    delete require.cache[ require.resolve( sPathInner ) ];
    fs.rmSync( sDir, { recursive: true, force: true });
  }
});
