"use strict";

const {
  aFormImplements, aFormTestedBy
} = require( "../scripts/implementation-directive-syntax.js" );

// @proves s-wu4wc8
// @proves s-5un01z
/* {#ut-atqh2h} */ test( "implementation directive form exports the required patterns", () => {
  expect( aFormImplements.reText.test( "@implements s-abc123" )).toBe( true );
  expect( aFormImplements.reLine.test( "$$$CONCORD$$$ @implements s-abc123" )).toBe( true );
  expect( aFormImplements.reLine.test( "$$$CONCORD$$$ @implements s-abc123@1234567" ))
    .toBe( true );
  expect( aFormImplements.reLine.test( "$$$CONCORD$$$ @implements s-ABC123" ))
    .toBe( false );
  expect( aFormImplements.reLine.test( "$$$CONCORD$$$ @implements s-abc123 extra" ))
    .toBe( false );
  expect( aFormImplements.reLoose.test( "// @implements s-abc123" ))
    .not.toBeNull();
  expect( aFormImplements.bGuard ).toBe( false );
});

// @proves s-0nbv3q
// @proves s-5un01z
/* {#ut-iqk7t8} */ test( "tested-by patterns recognize unit links", () => {
  expect( aFormTestedBy.reText.test( "@tested-by #ut-abc123" )).toBe( true );
  expect( aFormTestedBy.reLine.test( "$$$CONCORD$$$ @tested-by #ut-abc123" )).toBe( true );
  expect( aFormTestedBy.reLoose.test( "// @tested-by #ut-abc123" ))
    .not.toBeNull();

  expect( aFormTestedBy.reText.test( "@proves s-abc123" )).toBe( false );
  expect( aFormTestedBy.reLine.test( "$$$CONCORD$$$ @tested-by" )).toBe( false );
  expect( aFormTestedBy.reLine.test( "$$$CONCORD$$$ @tested-by #ut-abc123 extra" ))
    .toBe( false );
  expect( aFormTestedBy.reLine.test( "/* @tested-by #ut-abc123 */" ))
    .toBe( false );
  expect( aFormTestedBy.reLoose.test( "// @tested-by" )).toBe( false );
});
