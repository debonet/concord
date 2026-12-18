"use strict";

const assert = require( "node:assert/strict" );
const { fxJsonParsed } = require( "../scripts/agents-sync-records.js" );

// @proves s-0woned
/* {#ut-rfaeii} */ test( "record JSON parsing returns parsed values and rejects malformed JSON", () => {
  assert.deepStrictEqual(
    fxJsonParsed( '{"alpha.md":"a"}' ), { "alpha.md": "a" }
  );
  assert.strictEqual( fxJsonParsed( "{ not json" ), null );
});
