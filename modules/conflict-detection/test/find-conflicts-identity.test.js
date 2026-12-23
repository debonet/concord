"use strict";

const assert = require( "assert" );
const { fsConflictId } = require( "../scripts/find-conflicts-scoring.js" );

// @proves s-32qvc5
/* {#ut-xifvv7} */ test( "conflict ids hash the sorted statement ids and exact text only", () => {
  const aPair = {
    aFirst: { sType: "m", sId: "s-b", sText: "Second claim" },
    aSecond: { sType: "g", sId: "s-a", sText: "First claim" }
  };
  const aRetypedAndReversed = {
    aFirst: { ...aPair.aSecond, sType: "s" },
    aSecond: { ...aPair.aFirst, sType: "s" }
  };

  assert.strictEqual( fsConflictId( aPair ), "conflict-2be9797be0f2b195" );
  assert.strictEqual( fsConflictId( aRetypedAndReversed ), "conflict-2be9797be0f2b195" );
});
