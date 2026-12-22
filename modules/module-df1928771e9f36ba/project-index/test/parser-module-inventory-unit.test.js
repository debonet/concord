"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  faParserModuleBytes, fvaParserModulePaths
} = require( "../scripts/parser-module-inventory.js" );

// @spec modules/module-df1928771e9f36ba/specs/parser-module-inventory.md
// @proves s-8v2n6f
// @proves s-7r4m1c
// @proves s-6h2r9x
// @proves s-7m4p2q
// @proves s-v4m8q2
/* {#ut-83dazp} */ test( "reads parser module bytes in stable inventory order", () => {
  const vsPath = fvaParserModulePaths( process.cwd());
  expect( vsPath.some(( sPath ) => (
    sPath.endsWith( "/project-index/scripts/relationship-index.js" )
  ))).toBe( true );
  expect( vsPath.some(( sPath ) => (
    sPath.endsWith( "/project-index/scripts/project-source-reader.js" )
  ))).toBe( true );
  const fsRead = jest.spyOn( fs, "readFileSync" ).mockImplementation(
    ( sPath ) => Buffer.from( String( sPath ))
  );
  try{
    expect( faParserModuleBytes( process.cwd())).toEqual(
      vsPath.map(( sPath ) => Buffer.from( sPath ))
    );
    expect( fvaParserModulePaths( process.cwd())).toEqual( vsPath );
  }
  finally{
    fsRead.mockRestore();
  }
  const sTemp = fs.mkdtempSync( path.join( __dirname, "../../tmp/parser-inventory-" ));
  try{
    const sNestedScripts = path.join( sTemp, "transient", "scripts" );
    fs.mkdirSync( sNestedScripts, { recursive: true });
    fs.writeFileSync( path.join( sNestedScripts, "relationship-index.js" ), "" );
    expect( fvaParserModulePaths( process.cwd())).toEqual( vsPath );
  }
  finally{
    fs.rmSync( sTemp, { recursive: true, force: true });
  }
});
