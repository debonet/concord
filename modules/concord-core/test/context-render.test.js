"use strict";

const assert = require( "assert" );
const { faRender, fnEstimateTokens } = require( "../scripts/context.js" );

// @proves s-hxpbqi
/* {#ut-lqp6u6} */ test( "context rendering reports its budget and a deterministic token estimate", () => {
  const aArgs = {
    sRole: "fixer",
    sIntent: "A sufficiently detailed request for a context pack.",
    nBudget: 500
  };
  const aFirst = faRender( aArgs, [] );
  const aSecond = faRender( aArgs, [] );

  assert.strictEqual( aFirst.sOut, aSecond.sOut );
  assert.strictEqual( aFirst.nEstimate, aSecond.nEstimate );
  assert.match( aFirst.sOut, /Budget: 500 estimated tokens/ );
  assert.match(
    aFirst.sOut,
    new RegExp( `Estimated output: ${aFirst.nEstimate} tokens` )
  );
  assert.strictEqual( aFirst.nEstimate, fnEstimateTokens( aFirst.sOut ));
});
