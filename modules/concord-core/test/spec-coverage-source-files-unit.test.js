"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  aCoverageFixture, fWriteConcord
} = require( "../../../test/concord-fixture.js" );
const { fvsPathSourceInScope } = require(
  "../scripts/spec-coverage-measure.js"
);

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/coverage-source-files-unit-" )
);

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-ii54an
// @proves s-46jkes
// @proves s-g4m2qd
// @proves s-jhyvxq
// @proves s-qx8v2s
/* {#ut-2kwr6j} */ test( "source enumeration includes every nested file in scope", () => {
  fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "src", "custom-check.py" ), "def test_check(): pass\n" );
  fWriteConcord( sDirRoot, {
    languages: [ "javascript", "python" ],
    ignored_directories: [ "node_modules", "tmp" ],
    test_files: [ "src/custom-check.py" ],
    aCoverage: {
      ...aCoverageFixture,
      runs: [{ name: "root", directory: "." }],
      source_directories: [ "src", "packages/*/src", "missing" ]
    }
  });
  fs.mkdirSync( path.join( sDirRoot, "src", "nested" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "src", "main.js" ), "const a = 1;\n" );
  fs.writeFileSync(
    path.join( sDirRoot, "src", "nested", "child.js" ), "const b = 2;\n"
  );
  fs.mkdirSync( path.join( sDirRoot, "src", "tmp" ), { recursive: true });
  fs.writeFileSync(
    path.join( sDirRoot, "src", "tmp", "generated.js" ), "const ignored = 3;\n"
  );
  fs.mkdirSync( path.join( sDirRoot, "src", "node_modules", "pkg" ), {
    recursive: true
  });
  fs.writeFileSync(
    path.join( sDirRoot, "src", "node_modules", "pkg", "index.js" ), "const ignored = 1;\n"
  );
  fs.mkdirSync( path.join( sDirRoot, "packages", "web", "src", "nested" ), {
    recursive: true
  });
  fs.writeFileSync(
    path.join( sDirRoot, "packages", "web", "src", "view.js" ), "const view = 1;\n"
  );
  fs.writeFileSync(
    path.join( sDirRoot, "packages", "web", "src", "nested", "child.js" ),
    "const child = 1;\n"
  );
  fs.mkdirSync( path.join( sDirRoot, "packages", "web", "src", "tmp" ), {
    recursive: true
  });
  fs.writeFileSync(
    path.join( sDirRoot, "packages", "web", "src", "tmp", "generated.js" ),
    "const ignored = 4;\n"
  );
  fs.mkdirSync( path.join( sDirRoot, "packages", "web", "test" ), {
    recursive: true
  });
  fs.writeFileSync(
    path.join( sDirRoot, "packages", "web", "test", "excluded.js" ), "const test = 1;\n"
  );

  expect( fvsPathSourceInScope( sDirRoot, [ "src", "packages/*/src", "missing" ])).toEqual([
    "packages/web/src/nested/child.js",
    "packages/web/src/view.js",
    "src/main.js",
    "src/nested/child.js"
  ]);
  expect( fvsPathSourceInScope(
    sDirRoot, [ "src", "packages/*/src", "missing" ], [ "src/main.js" ]
  )).not.toContain( "src/main.js" );
  expect(() => fvsPathSourceInScope(
    sDirRoot, [ "src", "packages/*/src" ], [ "src/not-present.js" ]
  )).toThrow( "coverage.excluded_source_files names files outside "
    + "the measured source scope: src/not-present.js" );
});

// @proves s-7mylkq
/* {#ut-7mylkq} */ test( "measures a symlinked source file only at its real project path", () => {
  fWriteConcord( sDirRoot, {
    ignored_directories: [],
    aCoverage: {
      ...aCoverageFixture,
      runs: [{ name: "root", directory: "." }],
      source_directories: [ "modules" ]
    }
  });
  fs.mkdirSync( path.join( sDirRoot, "modules", "semantic-module" ), {
    recursive: true
  });
  fs.writeFileSync( path.join( sDirRoot, "modules", "semantic-module", "entry.js" ),
    "module.exports = 1;\n" );
  fs.symlinkSync( "semantic-module", path.join( sDirRoot, "modules", "module-legacy" ),
    "dir" );
  fs.symlinkSync( "missing-module", path.join( sDirRoot, "modules", "module-dangling" ),
    "dir" );

  expect( fvsPathSourceInScope( sDirRoot, [ "modules" ])).toEqual([
    "modules/semantic-module/entry.js"
  ]);
});
