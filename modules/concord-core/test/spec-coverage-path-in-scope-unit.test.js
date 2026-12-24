"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fbPathInScope } = require( "../scripts/spec-coverage-collect.js" );

const sRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/coverage-path-in-scope-" )
);

afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-bnd029
// @proves s-q7pnuf
// @proves s-pmq9t1
// @proves s-qx8v2s
/* {#ut-24ux4s} */ test( "source paths match declared directories and language rules, excluding tests and build output", () => {
  const vsDirSource = [ "src", "packages/*/src" ];
  for( const sPath of [ "src/tool.sh", "src/tool.bash", "src/bash-launcher" ]){
    const sPathAbs = path.join( sRoot, sPath );
    fs.mkdirSync( path.dirname( sPathAbs ), { recursive: true } );
    fs.writeFileSync(
      sPathAbs,
      sPath.endsWith( "bash-launcher" ) ? "#!/usr/bin/env bash\necho ok\n" : ""
    );
    fs.chmodSync( sPathAbs, sPath.endsWith( "bash-launcher" ) ? 0o755 : 0o644 );
    expect( fbPathInScope( sPath, vsDirSource, sRoot )).toBe( true );
  }

  const sShellLauncher = path.join( sRoot, "src", "shell-launcher" );
  fs.writeFileSync( sShellLauncher, "#!/bin/sh\necho ok\n" );
  fs.chmodSync( sShellLauncher, 0o755 );
  const sNotExecutable = path.join( sRoot, "src", "not-executable" );
  fs.writeFileSync( sNotExecutable, "#!/usr/bin/env bash\necho ok\n" );
  fs.chmodSync( sNotExecutable, 0o644 );

  for( const sPath of [ "src/app.js", "packages/web/src/component.jsx" ]){
    expect( fbPathInScope( sPath, vsDirSource, sRoot )).toBe( true );
  }
  for( const sPath of [
    "scripts/app.js",
    "src-other/app.js",
    "src/app.test.js",
    "src/test/run_tests.sh",
    "src/node_modules/pkg/index.js",
    "packages/web/src/dist/bundle.js",
    "src/shell-launcher",
    "src/not-executable"
  ]){
    expect( fbPathInScope( sPath, vsDirSource, sRoot )).toBe( false );
  }
  expect( fbPathInScope(
    "src/custom-check.py", vsDirSource, sRoot, [], [ "src/custom-check.py" ]
  )).toBe( false );
});
