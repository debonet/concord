"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSourceReader } = require( "../scripts/project-source-reader.js" );

class ConfigReader {
  fvsDirExpanded( sPattern ){ return [ sPattern ]; }
}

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

// @proves s-6g7x55
// @proves s-6g7x56
/* {#ut-prjbd9} */ test( "does not enumerate files beneath a child project root", () => {
  const sParent = path.join( sDirRoot, "packages", "parent.js" );
  const sChild = path.join( sDirRoot, "packages", "child", "child.js" );
  fs.mkdirSync( path.dirname( sParent ), { recursive: true });
  fs.mkdirSync( path.dirname( sChild ), { recursive: true });
  fs.writeFileSync( sParent, "source" );
  fs.writeFileSync( sChild, "source" );
  const reader = new aSource.TreeReader( sDirRoot, {
    dirs_specs: [], dirs_intents: [], dirs_guidance: [],
    vsDirRead: [ "packages" ], vsDirIgnored: [],
    child_projects: [{ project_id: "project-0123456789abcdef",
      path: "packages/child", kind: "subtree", required: false }]
  });
  expect( reader.fvsPathUnder( "packages", ( sPath ) => (
    fs.statSync( path.join( sDirRoot, sPath )).isFile()
  ))).toEqual([ "packages/parent.js" ]);
  expect( reader.fvaFile([
    "packages/parent.js", "packages/child/child.js"
  ]).map(( aFile ) => aFile.sPath )).toEqual([ "packages/parent.js" ]);
});
