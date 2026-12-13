"use strict";

const {
  fsKindForTarget,
  fsPathClean,
  fbCodeTarget
} = require( "../scripts/spec-map-index.js" );

// @proves s-en1xk7
/* {#ut-4fhfpl} */ test( "target classification distinguishes ids, spec paths, slugs, and collections", () => {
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
