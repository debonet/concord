"use strict";

const { fsSidecarTargetState } = require( "../scripts/spec-map-index.js" );

// @proves s-zpv3y7
/* {#ut-a5ui1w} */ test( "classifies sidecar targets by existence, file kind and marker support", () => {
  const asTestPath = new Set([ "test/inline.test.js", "test/identity.test" ]);
  const fsTextAt = () => "test( 'example', () => {} );\n";
  const fbFileRead = ( sPath ) => sPath === "src/commentable.js";
  const fsState = ( sPath, sKind ) => fsSidecarTargetState(
    sPath, sKind, asTestPath, fsTextAt, fbFileRead
  );

  expect( fsState( "src/missing.json", null )).toBe( "absent" );
  expect( fsState( "src/directory.json", "dir" ))
    .toBe( "not a regular file" );
  expect( fsState( "src/inner.concord", "file" )).toBe( "side file" );
  expect( fsState( "src/commentable.js", "file" )).toBe( "commentable" );
  expect( fsState( "package.json", "file" )).toBe( "read" );
  expect( fsState( "test/inline.test.js", "file" )).toBe( "test file" );
  expect( fsState( "test/identity.test", "file" ))
    .toBe( "test identity sidecar" );
});
