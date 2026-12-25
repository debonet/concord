"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fvaWalkProjectPaths } = require(
  "../scripts/project-path-walking.js"
);

const sDirRepo = path.join( __dirname, "../../.." );
const sDirRoot = path.join(
  sDirRepo, "tmp", "concord-path-walk-unit-" + process.pid
);

beforeAll(() => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDirRoot, "specs", "nested" ), { recursive: true });
  fs.mkdirSync(
    path.join( sDirRoot, "specs", "nested", "generated" ),
    { recursive: true }
  );
  fs.writeFileSync( path.join( sDirRoot, "specs", "root.md" ), "root" );
  fs.writeFileSync( path.join( sDirRoot, "specs", "nested", "child.md" ), "child" );
  fs.writeFileSync(
    path.join( sDirRoot, "specs", "nested", "generated", "ignored.md" ),
    "ignored"
  );
  fs.mkdirSync( path.join( sDirRoot, "assets" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "assets", "data.json" ), "{}" );
  fs.writeFileSync(
    path.join( sDirRoot, "assets", "data.json.concord" ), "@implements s-x"
  );
});

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-u2f7n6
// @proves s-f6v2q9
// @proves s-a9p2v6
// @proves s-pkmrq7
/* {#ut-zwa51e} */ test( "walks unique project paths without reading file contents", () => {
  const fsRead = jest.spyOn( fs, "readFileSync" );
  const vsPath = fvaWalkProjectPaths(
    sDirRoot,
    [ "specs", "specs/nested", "assets", "missing" ],
    [ "generated" ]
  );

  expect( vsPath ).toEqual([
    "assets/data.json",
    "assets/data.json.concord",
    "specs/nested/child.md",
    "specs/root.md"
  ]);
  expect( fsRead ).not.toHaveBeenCalled();
  fsRead.mockRestore();
});

// @proves s-6g7x55
// @proves s-6g7x56
/* {#ut-prjbd2} */ test( "excludes files below an explicit project boundary", () => {
  const vsPath = fvaWalkProjectPaths(
    sDirRoot, [ "specs", "assets" ], [ "generated" ], [ "assets" ]
  );
  expect( vsPath ).toEqual([ "specs/nested/child.md", "specs/root.md" ]);
});
