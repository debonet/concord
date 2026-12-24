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
// @proves s-bnd013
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

// @proves s-bnd021
/* {#it-r7v4kx} */ test( "full cache clearing is limited to clean while mutations invalidate files", () => {
  const vsCommandFile = [
    "clean.js", "diagnostics.js", "query.js", "validate.js", "remap.js",
    "concord-migrate.js", "concord-move.js", "concord-remove.js",
    "concord-set.js", "dirty-command.js"
  ];
  const fsCommandPath = ( sName ) => path.join( __dirname,
    sName === "concord-remove.js"
      ? "../../concord-remove/scripts" : "../scripts", sName
  );
  const sClearImport = /\{\s*fClearCache\s*\}\s*=\s*require\(/;
  const vsImporter = vsCommandFile.filter(( sName ) => (
    sClearImport.test( fs.readFileSync( fsCommandPath( sName ), "utf8" ))
  ));
  expect( vsImporter ).toEqual([ "clean.js" ]);
  const vsInvalidateImporter = vsCommandFile.filter(( sName ) => (
    /fInvalidateCachedFiles/u.test( fs.readFileSync( fsCommandPath( sName ), "utf8" ))
  ));
  expect( vsInvalidateImporter ).toEqual([
    "concord-move.js", "concord-remove.js", "concord-set.js", "dirty-command.js"
  ]);
});
