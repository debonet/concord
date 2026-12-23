"use strict";

const { fsKindForTarget } = require(
  "../../artifact-model/scripts/artifact-target-syntax.js"
);
const { fsPathClean, fbCodeTarget } = require(
  "../../project-index/scripts/artifact-target-resolution.js"
);

// @proves s-en1xk7
// @proves s-pirwy6
/* {#it-4fhfpl} */ test( "target classification distinguishes ids, spec paths, slugs, and collections", () => {
  expect( fsKindForTarget( "s-abc123" )).toBe( "id" );
  expect( fsKindForTarget( "m-def456" )).toBe( "id" );
  expect( fsKindForTarget( "specs/build.md" )).toBe( "path" );
  expect( fsKindForTarget( "specs/build.md#build-and-test" )).toBe( "slug" );
  expect( fsKindForTarget( "packages/*/specs/" )).toBe( "collection" );
  expect( fsKindForTarget( "src/build.js" )).toBe( "path" );
  expect( fsKindForTarget( "../outside.md" )).toBeNull();

  expect( fsPathClean( "specs/../specs/build.md" )).toBe( "specs/build.md" );
  expect( fbCodeTarget( "specs/../specs/build.md" )).toBe( false );
  expect( fbCodeTarget( "src/build.js" )).toBe( true );
  expect( fbCodeTarget( "packages/*/specs/" )).toBe( false );
});
