"use strict";

const fs = require( "fs" );
const {
  faParserModuleBytes, fvaParserModulePaths
} = require( "../scripts/parser-module-inventory.js" );

// @spec modules/module-df1928771e9f36ba/specs/parser-module-inventory.md
// @proves s-8v2n6f
// @proves s-7r4m1c
/* {#ut-83dazp} */ test( "reads parser module bytes in stable inventory order", () => {
  const vsPath = fvaParserModulePaths( process.cwd());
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
});
