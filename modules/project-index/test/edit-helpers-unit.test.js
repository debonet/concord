"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSourceReader } = require( "../scripts/project-source-reader.js" );
const aSource = faSourceReader({
  ConfigReader: class {},
  fsPosix: ( sPath ) => sPath.split( path.sep ).join( "/" ),
  fsPathClean: ( sPath ) => sPath.split( path.sep ).join( "/" )
});
const sDirRoot = path.join( __dirname, "..", "tmp",
  `edit-helpers-ignored-${process.pid}` );

afterEach(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-bpzckm
/* {#ut-7f6l71} */ test( "reader ignores configured directory names at any path depth", () => {
  [
    "packages/demo/node_modules/example/index.js",
    "packages/demo/node_modules-old/file.js",
    "packages/demo/src/file.js"
  ].forEach(( sPath ) => {
    const sPathFull = path.join( sDirRoot, sPath );
    fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
    fs.writeFileSync( sPathFull, "source" );
  });
  const reader = new aSource.TreeReader( sDirRoot, {
    vsDirIgnored: [ "node_modules" ]
  });
  expect( reader.fvsPathUnder( "packages", ( sPath ) => (
    fs.statSync( path.join( sDirRoot, sPath )).isFile()
  ))).toEqual([
    "packages/demo/node_modules-old/file.js",
    "packages/demo/src/file.js"
  ]);
});
