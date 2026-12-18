"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ParseCache } = require( "../scripts/parse-cache.js" );

const sDirProject = path.join( __dirname, "../../.." );
const sDirTemp = fs.mkdtempSync(
  path.join( sDirProject, "tmp", "concord-cache-write-unit-" )
);

afterAll(() => {
  fs.rmSync( sDirTemp, { recursive: true, force: true });
});

// @proves s-opw47h
/* {#ut-iuk1j5} */ test( "cache writes publish atomically and failures leave no entry", () => {
  const aCache = new ParseCache( sDirTemp, "atomic-write" );
  const aFile = {
    sPath: "specs/a.md",
    sText: "alpha",
    nSize: "5",
    sMtimeNs: "1"
  };
  const sExpected = "parsed result";
  const fnParse = jest.fn(() => sExpected );
  const fRename = fs.renameSync;
  const fsRename = jest.spyOn( fs, "renameSync" );
  try{
    fsRename.mockImplementation(( sTemp, sFinal ) => {
      expect( sTemp ).toMatch( /\.tmp$/ );
      expect( sFinal ).toMatch( /\.bin$/ );
      expect( fs.existsSync( sFinal )).toBe( false );
      expect( fs.readFileSync( sTemp )).toBeInstanceOf( Buffer );
      return fRename.call( fs, sTemp, sFinal );
    });
    expect( aCache.fxParse( "spec", aFile, fnParse )).toBe( sExpected );
  }
  finally{
    fsRename.mockRestore();
  }
  expect( fnParse ).toHaveBeenCalledTimes( 1 );
  const sPathCache = path.join( sDirTemp, "tmp", "concord", "cache" );
  let asEntries = fs.readdirSync( sPathCache, { recursive: true });
  expect( asEntries.some(( sEntry ) => sEntry.endsWith( ".bin" ))).toBe( true );
  expect( asEntries.some(( sEntry ) => sEntry.endsWith( ".tmp" ))).toBe( false );

  fs.rmSync( sPathCache, { recursive: true, force: true });
  fs.mkdirSync( sPathCache, { recursive: true });
  const fsRenameFailure = jest.spyOn( fs, "renameSync" ).mockImplementation(() => {
    throw new Error( "fixture rename failure" );
  });
  try{
    expect( aCache.fxParse( "spec", aFile, fnParse )).toBe( sExpected );
  }
  finally{
    fsRenameFailure.mockRestore();
  }
  asEntries = fs.readdirSync( sPathCache, { recursive: true });
  expect( asEntries.some(( sEntry ) => sEntry.endsWith( ".tmp" ))).toBe( false );
  expect( asEntries.some(( sEntry ) => sEntry.endsWith( ".bin" ))).toBe( false );
  expect( fnParse ).toHaveBeenCalledTimes( 2 );
});
