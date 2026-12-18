"use strict";

const { fasIdProved } = require( "../scripts/specification-roots.js" );

// @proves s-uny6ly
// @proves s-1yuomz
// @proves s-mr4w8q
/* {#ut-w0bh08} */ test( "collects proved statement ids and excludes guard-only ids", () => {
  const aModel = {
    vaCallTest: [
      {
        vaStmt: [ { sId: "s-proved" }, { sId: "s-duplicate" } ],
        vaStmtGuard: [ { sId: "s-guard-only" } ]
      },
      {
        vaStmt: [ { sId: "s-duplicate" }, { sId: "s-second" } ],
        vaStmtGuard: [ { sId: "s-guard-only" } ]
      }
    ]
  };

  expect( fasIdProved( aModel )).toEqual(new Set([
    "s-proved", "s-duplicate", "s-second"
  ]));
  expect( fasIdProved({ vaCallTest: [] })).toEqual(new Set());
});
