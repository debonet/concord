"use strict";

const { fsReasonForTargetForm } = require(
  "../../project-index/scripts/artifact-target-resolution.js"
);

// @proves s-en1xk7
// @proves s-9zllrl
// @proves s-7h4j0s
/* {#ut-besv7r} */ test( "target form validation accepts supported targets and rejects malformed ones", () => {
  for( const sTarget of [
    "s-abc123",
    "specs/build.md",
    "specs/build.md#build-and-test",
    "packages/*/specs/",
    "packages/name/spec/"
  ]){
    expect( fsReasonForTargetForm( sTarget )).toBeNull();
  }

  expect( fsReasonForTargetForm( "" )).toBe( "empty target" );
  for( const sTarget of [
    "packages/*/src/",
    "packages/*/other/*/spec/",
    "../outside/specs/build.md",
    "specs/build.md#bad slug"
  ]){
    expect( fsReasonForTargetForm( sTarget )).toBe(
      "target " + sTarget + " in no known form"
    );
  }
});
