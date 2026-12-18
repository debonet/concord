"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/clean.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/clean-command-unit-" )
);
afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-ep4f5k
// @proves s-t7f2gm
// @proves s-55c4ab
/* {#ut-n50ivx} */ test( "clean accepts no arguments and rejects any supplied argument", () => {
  const vsOut = [];
  const vsErr = [];
  const vaCalled = [];
  const aDeps = { fClearCache: ( ...vaArg ) => ( vaCalled.push( vaArg ), 0 ) };
  const fWrite = ( s ) => vsOut.push( s );
  const fWriteErr = ( s ) => vsErr.push( s );

  expect( fzMain( [], sDirRoot, fWrite, fWriteErr, aDeps )).toBe( 0 );
  expect( vaCalled ).toHaveLength( 1 );
  expect( vaCalled[ 0 ][ 0 ]).toBe( sDirRoot );

  vsOut.length = 0;
  vsErr.length = 0;
  vaCalled.length = 0;
  expect( fzMain( [ "--bogus" ], sDirRoot, fWrite, fWriteErr, aDeps ))
    .toBe( 2 );
  expect( vaCalled ).toHaveLength( 0 );
  expect( vsOut ).toEqual([]);
  expect( vsErr ).toEqual([ "usage: concord clean\n" ]);
});

// @proves s-rm0017
/* {#ut-5q7w3n} */ test( "cache invalidation is limited to clean and source mutations", () => {
  const vsCommandFile = [
    "clean.js", "diagnostics.js", "query.js", "validate.js", "remap.js",
    "concord-migrate.js", "concord-move.js", "concord-remove.js"
  ];
  const sClearImport = /\{\s*fClearCache\s*\}\s*=\s*require\(/;
  const vsImporter = vsCommandFile.filter(( sName ) => (
    sClearImport.test( fs.readFileSync(
      path.join( __dirname, "..", "scripts", sName ), "utf8"
    ))
  ));
  expect( vsImporter ).toEqual([ "clean.js", "concord-move.js",
    "concord-remove.js" ]);
});
