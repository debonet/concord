"use strict";

const {
  aFormImplements, aFormTestedBy, aFormChecks
} = require( "../../project-index/scripts/implementation-directive-syntax.js" );

// @proves s-wu4wc8
// @proves s-c7n91p
// @proves s-0nbv3q
// @proves s-a5z7k9
// @proves s-5un01z
/* {#it-29jhoy} */ test( "the code directive forms recognize their directive comments", () => {
  expect( aFormImplements.reText.test( "@implements s-abc123" )).toBe( true );
  expect( aFormImplements.reLine.test( "$$$CONCORD$$$ @implements s-abc123@1234567" )).toBe( true );
  expect( aFormImplements.reLoose.test( "// @implements s-abc123" )).not.toBeNull();
  expect( aFormImplements.bGuard ).toBe( false );

  expect( aFormTestedBy.reText.test( "@tested-by #ut-abc123" )).toBe( true );
  expect( aFormTestedBy.reLine.test( "$$$CONCORD$$$ @tested-by #ut-abc123" )).toBe( true );
  expect( aFormTestedBy.reLoose.test( "// @tested-by #ut-abc123" )).not.toBeNull();
  expect( aFormTestedBy.bGuard ).toBe( false );

  expect( aFormChecks.reText.test( "@checks i-abc123@1234567" )).toBe( true );
  expect( aFormChecks.reLine.test( "$$$CONCORD$$$ @checks i-abc123@1234567" )).toBe( true );
  expect( aFormChecks.reLoose.test( "// @checks i-abc123@1234567" )).not.toBeNull();
  expect( aFormChecks.bGuard ).toBe( false );
});
