"use strict";

const {
  reTargetId, reTargetSlug, reTargetCollection, reTargetPath
} = require( "../scripts/artifact-target-syntax.js" );

// @proves s-en1xk7
// @proves s-9zllrl
/* {#ut-4b3irr} */ test( "target syntax regexes accept supported forms and reject malformed boundaries", () => {
  expect( reTargetId.test( "s-abc123" )).toBe( true );
  expect( reTargetId.test( "g-123abc" )).toBe( true );
  expect( reTargetId.test( "s-Abc123" )).toBe( false );
  expect( reTargetId.test( "s-abc12" )).toBe( false );

  expect( reTargetSlug.test( "specs/build.md#build-and-test" )).toBe( true );
  expect( reTargetSlug.test( "specs/build.md#étape-2" )).toBe( true );
  expect( reTargetSlug.test( "specs/build.md#" )).toBe( false );
  expect( reTargetSlug.test( "specs/build.md#bad slug" )).toBe( false );

  for( const sTarget of [
    "*/spec/", "*/specs/", "packages/group-1/*/specs/"
  ]){
    expect( reTargetCollection.test( sTarget )).toBe( true );
  }
  for( const sTarget of [
    "/packages/*/specs/",
    "packages//*/specs/",
    "packages/*/other/*/spec/",
    "packages/*/src/",
    "packages/*/specs"
  ]){
    expect( reTargetCollection.test( sTarget )).toBe( false );
  }

  expect( reTargetPath.test( "specs/build.md" )).toBe( true );
  expect( reTargetPath.test( "src/file-name.ts" )).toBe( true );
  expect( reTargetPath.test( "/absolute/path" )).toBe( false );
  expect( reTargetPath.test( "../outside" )).toBe( false );
  expect( reTargetPath.test( "packages/../outside" )).toBe( false );
});
