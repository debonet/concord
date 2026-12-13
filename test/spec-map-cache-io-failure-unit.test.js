"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ParseCache } = require( "../scripts/spec-map-cache.js" );

const sDirFixture = path.join(
  __dirname, "..", "tmp", "spec-map-cache-io-failure-" + process.pid
);

beforeEach(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));
afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));

// @proves s-q3feba
/* {#ut-adfeda} */ test( "cache read and write failures preserve parsed results silently", () => {
  const aFile = {
    sPath: "specs/a.md",
    sText: "alpha",
    nSize: "5",
    sMtimeNs: "1"
  };
  const fxParse = jest.fn(( aInput ) => aInput.sText.toUpperCase());
  const fReadFile = fs.readFileSync;
  const fsRead = jest.spyOn( fs, "readFileSync" ).mockImplementation(
    ( ...axArgs ) => {
      if( String( axArgs[ 0 ]).includes( `${path.sep}cache${path.sep}` )){
        throw new Error( "fixture cache read failure" );
      }
      return fReadFile.apply( fs, axArgs );
    }
  );
  try{
    expect( new ParseCache( sDirFixture, "read-failure" )
      .fxParse( "spec", aFile, fxParse )).toBe( "ALPHA" );
  }
  finally{
    fsRead.mockRestore();
  }

  const fWriteFile = fs.writeFileSync;
  const fsWrite = jest.spyOn( fs, "writeFileSync" ).mockImplementation(
    ( sPath, ...axArgs ) => {
      if( String( sPath ).endsWith( ".tmp" )){
        throw new Error( "fixture cache write failure" );
      }
      return fWriteFile.call( fs, sPath, ...axArgs );
    }
  );
  try{
    expect( new ParseCache( sDirFixture, "write-failure" )
      .fxParse( "spec", aFile, fxParse )).toBe( "ALPHA" );
  }
  finally{
    fsWrite.mockRestore();
  }
  expect( fxParse ).toHaveBeenCalledTimes( 2 );
  const asEntry = fs.readdirSync( path.join(
    sDirFixture, "tmp", "spec-map", "cache"
  ), { recursive: true }).filter(( sEntry ) => sEntry.endsWith( ".bin" ));
  expect( asEntry ).toHaveLength( 1 );
});
