"use strict";

const assert = require( "assert" );
const { reGuardText, reGuardLine, reGuardLoose } = require(
  "../scripts/guard-form.js"
);

// @proves s-9eix2j
/* {#ut-zwazl5} */ test( "guard lines require one exact statement id and stamped hash", () => {
  const sValid = "  $$$CONCORD$$$ @guards s-abc123@deadbee  \t";
  assert.deepStrictEqual( reGuardLine.exec( sValid )?.slice( 1 ), [
    "s-abc123", "deadbee"
  ]);
  assert.ok( reGuardText.test( "  @guards s-abc123@deadbee" ));

  for( const sInvalid of [
    "$$$CONCORD$$$ @guards s-abc123@deadbee extra",
    "$$$CONCORD$$$ @guards  s-abc123@deadbee, s-def456@abcdef0",
    "$$$CONCORD$$$ @guards s-abc12@deadbee",
    "$$$CONCORD$$$ @guards s-abc123@DEADBEE",
    "/* @guards s-abc123@deadbee */",
    "const sText = \"// @guards s-abc123@deadbee\";"
  ]){
    assert.strictEqual( reGuardLine.test( sInvalid ), false, sInvalid );
  }

  assert.deepStrictEqual(
    reGuardLoose.exec( "@guards s-abc123@bad-hash" )?.slice( 1 ),
    [ "s-abc123", "bad-hash" ]
  );
});
