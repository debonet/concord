"use strict";

const {
  reTargetId,
  reTargetSlug,
  reTargetCollection,
  reTargetPath,
  fsKindForTarget
} = require( "../scripts/artifact-target-syntax.js" );

// @spec modules/concord-core/specs/artifact-target-syntax.md
// @proves s-8eu345
// @proves s-m96pup
// @proves s-gtd07x
// @proves s-en1xk7
/* {#ut-z8p3qd} */ test( "artifact target syntax classifies supported forms without resolving them", () => {
  expect( fsKindForTarget( "s-abc123" )).toBe( "id" );
  expect( fsKindForTarget( "specs/build.md" )).toBe( "path" );
  expect( fsKindForTarget( "specs/build.md#build-and-test" )).toBe( "slug" );
  expect( fsKindForTarget( "packages/*/specs/" )).toBe( "collection" );
  expect( fsKindForTarget( "../outside.md" )).toBeNull();

  expect( reTargetId.test( "m-def456" )).toBe( true );
  expect( reTargetSlug.test( "specs/build.md#étape-2" )).toBe( true );
  expect( reTargetCollection.test( "packages/group-1/*/spec/" )).toBe( true );
  expect( reTargetPath.test( "src/build.js" )).toBe( true );

  expect( fsKindForTarget( "specs/build.md#bad slug" )).toBeNull();
  expect( fsKindForTarget( "/absolute/path" )).toBeNull();
});
