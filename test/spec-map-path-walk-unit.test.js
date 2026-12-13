"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { TreeReader } = require( "../scripts/spec-map-index.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirRoot = path.join(
  sDirRepo, "tmp", "spec-map-path-walk-unit-" + process.pid
);

beforeAll(() => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDirRoot, "specs", "nested" ), { recursive: true });
  fs.mkdirSync( path.join( sDirRoot, "specs", "generated" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "specs", "root.md" ), "root" );
  fs.writeFileSync( path.join( sDirRoot, "specs", "nested", "child.md" ), "child" );
  fs.writeFileSync(
    path.join( sDirRoot, "specs", "generated", "ignored.md" ), "ignored"
  );
});

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-nrp172
// @proves s-pkmrq7
// @proves s-0vnzcm
// @proves s-o2rdbo
// @proves s-abnt7s
/* {#ut-zwa51e} */ test( "walks nested files, skips ignored directories, and accepts a missing root", () => {
  const aReader = new TreeReader( sDirRoot, {
    vsDirIgnored: [ "generated" ]
  });
  const fvsPaths = () => aReader.fvsPathWalk( "specs" )
    .map(( sPath ) => sPath.replaceAll( "\\", "/" )).sort();

  expect( fvsPaths())
    .toEqual([ "specs/nested/child.md", "specs/root.md" ]);

  const sPathNew = path.join( sDirRoot, "specs", "new.md" );
  fs.writeFileSync( sPathNew, "new" );
  expect( fvsPaths()).toEqual([
    "specs/nested/child.md", "specs/new.md", "specs/root.md"
  ]);

  const sPathRenamed = path.join( sDirRoot, "specs", "renamed.md" );
  fs.renameSync( sPathNew, sPathRenamed );
  expect( fvsPaths()).toEqual([
    "specs/nested/child.md", "specs/renamed.md", "specs/root.md"
  ]);

  fs.rmSync( sPathRenamed );
  expect( fvsPaths())
    .toEqual([ "specs/nested/child.md", "specs/root.md" ]);

  expect( aReader.fvsPathWalk( "missing" )).toEqual([]);
});
