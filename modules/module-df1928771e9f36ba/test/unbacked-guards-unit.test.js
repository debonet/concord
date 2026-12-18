"use strict";

const { fvaUnbackedGuard } = require(
  "../scripts/statement-finding-analysis.js"
);

// @spec modules/module-df1928771e9f36ba/specs/statement-finding-analysis.md
// @proves s-337iwc
/* {#ut-10sm21} */ test( "selects resolving unbacked guard regions only", () => {
  const aUnbacked = { sId: "s-unbacked", sReason: null, bBacked: false };
  const aBacked = { sId: "s-backed", sReason: null, bBacked: true };
  const aUnresolved = { sId: "s-unresolved", sReason: "no such statement", bBacked: false };
  const vaGuard = [ aUnbacked, aBacked, aUnresolved ];

  expect( fvaUnbackedGuard( vaGuard )).toEqual([ aUnbacked ]);
  expect( vaGuard ).toEqual([ aUnbacked, aBacked, aUnresolved ]);
});
