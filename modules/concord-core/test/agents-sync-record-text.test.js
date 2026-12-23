"use strict";

const { fsRecordText } = require( "../scripts/agents-sync-records.js" );

// @proves s-j789n1
// @proves s-cmdkv2
/* {#ut-a6phnv} */ test( "record text is canonical for the same entry set", () => {
  const vaEntry = [ [ "alpha.md", "a".repeat( 64 )] ];
  const sExpected = JSON.stringify({
    "alpha.md": "a".repeat( 64 )
  }, null, 2 ) + "\n";

  expect( fsRecordText( Object.fromEntries( vaEntry ))).toBe( sExpected );
});
