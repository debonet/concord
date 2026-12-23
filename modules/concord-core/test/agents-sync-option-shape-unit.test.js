"use strict";

const { acArgForFlag } = require( "../scripts/agents-sync.js" );

// @proves s-n7q049
/* {#ut-bgnk3y} */ test( "agents-sync declares each supported option and its argument count", () => {
  expect( acArgForFlag ).toEqual({
    "--dir": 1,
    "--roles": 1,
    "--force": 0
  });
});
