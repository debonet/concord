"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSourceReader } = require( "../scripts/project-source-reader.js" );

class ConfigReader {}

const aSource = faSourceReader({
  ConfigReader,
  fsPosix: ( sPath ) => sPath.split( path.sep ).join( "/" ),
  fsPathClean: ( sPath ) => sPath.split( path.sep ).join( "/" )
});
const sDirRoot = path.join( __dirname, "..", "tmp",
  `ignored-directory-unit-${process.pid}` );

afterEach(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-bpzckm
/* {#ut-6efnfk} */ test( "ignores matching directory segments at any depth only", () => {
  [
    "packages/alpha/generated/file.js",
    "packages/alpha/generated-file.js",
    "packages/alpha/src/file.js"
  ].forEach(( sPath ) => {
    const sPathFull = path.join( sDirRoot, sPath );
    fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
    fs.writeFileSync( sPathFull, "source" );
  });
  const reader = new aSource.TreeReader( sDirRoot, {
    vsDirIgnored: [ "generated" ]
  });
  expect( reader.fvsPathUnder( "packages", ( sPath ) => (
    fs.statSync( path.join( sDirRoot, sPath )).isFile()
  ))).toEqual([
    "packages/alpha/generated-file.js",
    "packages/alpha/src/file.js"
  ]);
});
