"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  fvsDirSourceForRoot, fbInRootScope, fbPathInRoot, fbPathBuilt
} = require( "../scripts/spec-coverage-collect.js" );

const sRoot = path.join( __dirname, "..", "tmp", `coverage-source-scope-${process.pid}` );

beforeEach(() => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.mkdirSync( sRoot, { recursive: true });
  for( const sDirectory of [ "specs", "intent", "guidance", "roles" ] ){
    fs.mkdirSync( path.join( sRoot, sDirectory ), { recursive: true });
  }
  const aConfig = JSON.parse( fs.readFileSync(
    path.join( __dirname, "../../../concord.json" ), "utf8"
  ));
  aConfig.spec_directories = [ "specs" ];
  aConfig.coverage.source_directories = [ "src", "packages/*/src" ];
  delete aConfig.file_wide_relationship_exceptions;
  fs.writeFileSync( path.join( sRoot, "concord.json" ), JSON.stringify( aConfig ));
});

afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-bnd029
// @proves s-46jkes
// @proves s-d8q2m5
// @proves s-qx8v2s
/* {#ut-cako49} */ test( "declared source scope includes only eligible paths and excludes tests, dependencies, and build output", () => {
  expect( fvsDirSourceForRoot( sRoot )).toEqual([ "src", "packages/*/src" ]);
  expect( fbInRootScope( sRoot, "src/main.js" )).toBe( true );
  expect( fbInRootScope( sRoot, "packages/web/src/view.jsx" )).toBe( true );
  expect( fbInRootScope( sRoot, "src/main.py" )).toBe( true );
  expect( fbInRootScope( sRoot, "src/test_main.py" )).toBe( false );
  expect( fbInRootScope( sRoot, "src/main_test.py" )).toBe( false );
  expect( fbInRootScope( sRoot, "scripts/tool.js" )).toBe( false );
  expect( fbInRootScope( sRoot, "src/example.test.js" )).toBe( false );
  expect( fbInRootScope( sRoot, "src/node_modules/pkg/index.js" )).toBe( false );
  expect( fbInRootScope( sRoot, "packages/web/src/dist/bundle.js" )).toBe( false );

  expect( fbPathInRoot( "src/main.js" )).toBe( true );
  expect( fbPathInRoot( "../outside.js" )).toBe( false );
  expect( fbPathInRoot( "src/node_modules/pkg/index.js" )).toBe( false );
  expect( fbPathBuilt( "packages/web/dist/bundle.js" )).toBe( true );
  expect( fbPathBuilt( "packages/web/src/view.jsx" )).toBe( false );
  expect( fbPathBuilt( "../dist/bundle.js" )).toBe( false );
});
