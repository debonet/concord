"use strict";

const assert = require( "assert" );
const { aFormGuard } = require( "../scripts/test-directive-syntax.js" );

// @proves s-4o88k8
// @proves s-8pgxax
/* {#ut-7eaq9m} */ test( "only line-comment guard directives are read, including malformed ones", () => {
  assert.deepStrictEqual( aFormGuard, {
    reText: aFormGuard.reText,
    reLine: aFormGuard.reLine,
    reLoose: aFormGuard.reLoose,
    bGuard: true
  });
  assert.strictEqual( aFormGuard.reText.test( "@guards s-abc123" ), true );
  assert.deepStrictEqual(
    aFormGuard.reLine.exec( "$$$CONCORD$$$ @guards s-abc123@1234567" )?.slice( 1 ),
    [ "s-abc123", "1234567" ]
  );
  assert.strictEqual( aFormGuard.reLoose.test( "@guards s-abc123" ), true );
});
